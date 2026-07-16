"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../lib/api";
import { getCurrentUser } from "../lib/auth";
import type { CartItem, User } from "../types";

type PaymentMethod = "cash_on_delivery" | "demo_card" | "demo_mobile";

const paymentOptions: Array<{ value: PaymentMethod; label: string; detail: string }> = [
  { value: "cash_on_delivery", label: "Cash on delivery", detail: "Pay when your order arrives" },
  { value: "demo_card", label: "Demo card", detail: "Simulated instant card payment" },
  { value: "demo_mobile", label: "Demo mobile", detail: "Simulated mobile wallet payment" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash_on_delivery");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [mobile, setMobile] = useState({ number: "", pin: "" });
  const [formError, setFormError] = useState("");

  const fetchCheckout = useCallback(async () => {
    const currentUser = await getCurrentUser();
    if (!currentUser) { router.push("/login"); setLoading(false); return; }
    try {
      const response = await api.get<CartItem[]>(`/customer/cart/${currentUser.id}`);
      setUser(currentUser);
      setShippingAddress(currentUser.address ?? "");
      setCartItems(response.data);
    } catch (error) {
      setFormError(getApiMessage(error, "Could not load checkout"));
    } finally { setLoading(false); }
  }, [router]);

  useEffect(() => { const id = window.setTimeout(() => void fetchCheckout(), 0); return () => clearTimeout(id); }, [fetchCheckout]);

  const totalPrice = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const validatePayment = () => {
    if (!shippingAddress.trim()) return "Enter a delivery address.";
    if (!cartItems.length) return "Your cart is empty.";
    if (paymentMethod === "demo_card") {
      if (card.number.replace(/\s/g, "").length !== 16) return "Enter a 16-digit demo card number.";
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) return "Enter expiry as MM/YY.";
      if (!/^\d{3}$/.test(card.cvc)) return "Enter a 3-digit demo CVC.";
    }
    if (paymentMethod === "demo_mobile") {
      if (!/^01\d{9}$/.test(mobile.number)) return "Enter an 11-digit mobile number.";
      if (!/^\d{4}$/.test(mobile.pin)) return "Enter the 4-digit demo PIN.";
    }
    return "";
  };

  const placeOrder = async () => {
    if (!user || placingOrder) return;
    const validationMessage = validatePayment();
    if (validationMessage) { setFormError(validationMessage); return; }

    try {
      setPlacingOrder(true); setFormError("");
      const response = await api.post<{ orderId: number }>(`/customer/order/${user.id}`, {
        shippingAddress: shippingAddress.trim(),
        paymentMethod,
        paymentDetails:
          paymentMethod === "demo_card"
            ? {
                cardNumber: card.number,
                expiry: card.expiry,
                cvc: card.cvc,
              }
            : paymentMethod === "demo_mobile"
              ? {
                  mobileNumber: mobile.number,
                  pin: mobile.pin,
                }
              : undefined,
      });
      router.push(`/orders/${response.data.orderId}?placed=1`);
    } catch (error) {
      setFormError(getApiMessage(error, "Could not place your order"));
    } finally { setPlacingOrder(false); }
  };

  if (loading) return <main className="min-h-screen grid place-items-center text-2xl font-bold text-teal-700">Loading checkout...</main>;

  return <main className="min-h-screen px-5 py-10"><div className="mx-auto max-w-6xl">
    <header className="mb-8"><p className="font-bold uppercase text-teal-700">Secure checkout</p><h1 className="text-4xl font-black text-gray-900">Complete your order</h1></header>
    {!cartItems.length ? <div className="rounded-lg border bg-white p-12 text-center"><h2 className="text-2xl font-black">Your cart is empty</h2></div> :
    <div className="grid gap-7 lg:grid-cols-[1.35fr_0.65fr]">
      <section className="space-y-6">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"><h2 className="text-xl font-black">Delivery address</h2><textarea value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} className="mt-4 h-28 w-full resize-none rounded-lg border border-gray-300 p-4 focus:border-teal-600 focus:outline-none" placeholder="House, road, area and city" /></div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-black">Payment</h2><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">DEMO GATEWAY</span></div>
          <p className="mt-2 text-sm text-gray-500">No real charge is made. Use demo values only.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">{paymentOptions.map((option) => <button type="button" key={option.value} onClick={() => { setPaymentMethod(option.value); setFormError(""); }} className={`min-h-24 rounded-lg border p-4 text-left ${paymentMethod === option.value ? "border-teal-600 bg-teal-50 ring-2 ring-teal-100" : "border-gray-200 bg-white"}`}><strong className="block">{option.label}</strong><span className="mt-1 block text-xs text-gray-500">{option.detail}</span></button>)}</div>
          {paymentMethod === "demo_card" && <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2 text-sm font-bold">Card number<input inputMode="numeric" maxLength={19} value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim() })} placeholder="4242 4242 4242 4242" className="mt-2 w-full rounded-lg border p-3 font-normal" /></label><label className="text-sm font-bold">Expiry<input maxLength={5} value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="12/30" className="mt-2 w-full rounded-lg border p-3 font-normal" /></label><label className="text-sm font-bold">CVC<input inputMode="numeric" maxLength={3} value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })} placeholder="123" className="mt-2 w-full rounded-lg border p-3 font-normal" /></label><p className="sm:col-span-2 text-xs font-semibold text-gray-500">Try 4242 4242 4242 4242, 12/30, 123.</p></div>}
          {paymentMethod === "demo_mobile" && <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">Mobile number<input inputMode="numeric" maxLength={11} value={mobile.number} onChange={(e) => setMobile({ ...mobile, number: e.target.value.replace(/\D/g, "") })} placeholder="01XXXXXXXXX" className="mt-2 w-full rounded-lg border p-3 font-normal" /></label><label className="text-sm font-bold">Demo PIN<input type="password" inputMode="numeric" maxLength={4} value={mobile.pin} onChange={(e) => setMobile({ ...mobile, pin: e.target.value.replace(/\D/g, "") })} placeholder="1234" className="mt-2 w-full rounded-lg border p-3 font-normal" /></label></div>}
        </div>
      </section>
      <aside className="h-fit rounded-lg border border-gray-200 bg-white p-6 shadow-sm lg:sticky lg:top-28"><h2 className="text-xl font-black">Order summary</h2><div className="my-5 space-y-4">{cartItems.map((item) => <div key={item.id} className="flex justify-between gap-4 text-sm"><span><strong className="block">{item.product.name}</strong><span className="text-gray-500">Qty {item.quantity}</span></span><strong>${(item.product.price * item.quantity).toFixed(2)}</strong></div>)}</div><div className="flex justify-between border-t pt-5 text-xl"><strong>Total</strong><strong className="text-teal-700">${totalPrice.toFixed(2)}</strong></div>{formError && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{formError}</p>}<button onClick={() => void placeOrder()} disabled={placingOrder} className="mt-5 w-full rounded-lg bg-teal-700 px-5 py-4 text-lg font-black text-white hover:bg-teal-800 disabled:bg-gray-400">{placingOrder ? "Processing demo payment..." : paymentMethod === "cash_on_delivery" ? "Place order" : `Pay $${totalPrice.toFixed(2)}`}</button><p className="mt-3 text-center text-xs text-gray-500">Demo transaction only. No money will be charged.</p></aside>
    </div>}
  </div></main>;
}

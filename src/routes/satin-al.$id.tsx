import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, Lock, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { TextAreaField, TextField } from "@/components/shop/Field";
import { getPieceState } from "@/lib/drop";
import { formatDateTimeTR, formatTRY, whatsappLink } from "@/lib/format";
import {
  buyerSchema,
  cardSchema,
  collectErrors,
  type BuyerInput,
  type CardInput,
  type FieldErrors,
} from "@/lib/order-schema";
import type { OrderSummary } from "@/lib/orders.server";
import { TEST_CARDS } from "@/lib/payment/test-cards";
import { pieceQuery, settingsQuery } from "@/lib/queries";
import { submitOrder } from "@/lib/shop.functions";
import { DELIVERY_NOTE, ORDER_STATUS_LABELS, RETURN_POLICY_TEXT } from "@/lib/texts";
import type { Piece } from "@/lib/types";
import { cn } from "@/lib/utils";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/satin-al/$id")({
  loader: ({ context, params }) => {
    if (!UUID.test(params.id)) throw notFound();
    return context.queryClient.ensureQueryData(pieceQuery(params.id));
  },
  head: () => ({
    meta: [
      { title: "Sipariş ve Ödeme — CHUVAL" },
      { name: "description", content: "CHUVAL sipariş ve ödeme adımı." },
      { property: "og:title", content: "Sipariş ve Ödeme — CHUVAL" },
      { property: "og:description", content: "CHUVAL sipariş ve ödeme adımı." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
  errorComponent: () => <Message title="Sipariş sayfası yüklenemedi" />,
  notFoundComponent: () => <Message title="Bu parça bulunamadı" />,
});

function Message({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {text ? <p className="mt-3 text-sm text-muted-foreground">{text}</p> : null}
      <Link to="/" className="mt-5 inline-block text-sm underline underline-offset-4">
        Günün Seçkisine dön
      </Link>
    </div>
  );
}

const EMPTY_BUYER: BuyerInput = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  district: "",
  neighborhood: "",
  addressLine: "",
  invoiceType: "bireysel",
  tckn: "",
  taxNumber: "",
  taxOffice: "",
  companyTitle: "",
  returnPolicyAccepted: false,
};

const EMPTY_CARD: CardInput = { holder: "", number: "", expiry: "", cvc: "" };

const primaryButton =
  "inline-flex h-12 items-center justify-center bg-primary px-8 text-sm font-semibold tracking-[0.14em] text-primary-foreground uppercase transition-colors hover:bg-brass-deep disabled:cursor-not-allowed disabled:opacity-60";

function CheckoutPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(pieceQuery(id));
  const { piece } = data;
  const [step, setStep] = useState<"form" | "payment">("form");
  const [buyer, setBuyer] = useState<BuyerInput>(EMPTY_BUYER);
  const [order, setOrder] = useState<OrderSummary | null>(null);

  if (order) return <OrderConfirmation order={order} />;

  if (getPieceState(piece, data.dropDate) !== "satista") {
    return (
      <Message
        title="Bu parça artık satışta değil"
        text="Parça satılmış ya da yayın süresi dolmuş olabilir. Günün diğer parçalarına göz atabilirsiniz."
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/parca/$id"
        params={{ id: piece.id }}
        className="eyebrow inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden /> Parçaya dön
      </Link>
      <h1 className="mt-4 text-4xl font-semibold">Sipariş ve Ödeme</h1>
      <ol className="eyebrow mt-4 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
        <li className={cn(step === "form" && "text-brass-deep")}>1 · Alıcı ve Fatura Bilgileri</li>
        <li className={cn(step === "payment" && "text-brass-deep")}>2 · Ödeme</li>
        <li>3 · Sipariş Özeti</li>
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 min-w-0 lg:order-1">
          {step === "form" ? (
            <BuyerForm
              initial={buyer}
              onDone={(value) => {
                setBuyer(value);
                setStep("payment");
                window.scrollTo({ top: 0 });
              }}
            />
          ) : (
            <PaymentForm piece={piece} buyer={buyer} onBack={() => setStep("form")} onPaid={setOrder} />
          )}
        </div>
        <PieceSummary piece={piece} />
      </div>
    </div>
  );
}

function PieceSummary({ piece }: { piece: Piece }) {
  const cover = piece.photos[0];
  return (
    <aside className="order-1 h-fit border border-border bg-card p-5 lg:order-2">
      <p className="eyebrow text-brass-deep">Siparişiniz</p>
      <div className="mt-3 grid grid-cols-[5rem_minmax(0,1fr)] gap-4 lg:grid-cols-1">
        {cover ? (
          <img
            src={cover}
            alt={piece.name}
            width={400}
            height={300}
            className="aspect-[4/3] w-full border border-border object-cover"
          />
        ) : null}
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight font-semibold">{piece.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{piece.dimensions}</p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Parça</dt>
          <dd className="tabular-nums">{formatTRY(piece.price_try)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Kargo</dt>
          <dd className="text-olive">Ücretsiz</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold">
          <dt>Toplam</dt>
          <dd className="tabular-nums">{formatTRY(piece.price_try)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{DELIVERY_NOTE}</p>
    </aside>
  );
}

function BuyerForm({ initial, onDone }: { initial: BuyerInput; onDone: (value: BuyerInput) => void }) {
  const [value, setValue] = useState<BuyerInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = <K extends keyof BuyerInput>(key: K, v: BuyerInput[K]) => {
    setValue((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => {
      const { [key]: _removed, ...rest } = prev;
      return rest;
    });
  };
  const text = (key: Exclude<keyof BuyerInput, "returnPolicyAccepted" | "invoiceType">) => ({
    value: value[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    required: true,
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = buyerSchema.safeParse(value);
    if (!result.success) {
      setErrors(collectErrors(result.error.issues));
      return;
    }
    onDone(result.data);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10">
      <fieldset className="space-y-4">
        <legend className="font-display text-2xl font-semibold">Alıcı Bilgileri</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="fullName" label="Ad-Soyad" autoComplete="name" className="sm:col-span-2" {...text("fullName")} />
          <TextField
            id="phone"
            label="Telefon Numarası"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="05xx xxx xx xx"
            {...text("phone")}
          />
          <TextField id="email" label="E-posta Adresi" type="email" autoComplete="email" {...text("email")} />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-2xl font-semibold">Kargo Adresi</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField id="city" label="İl" autoComplete="address-level1" {...text("city")} />
          <TextField id="district" label="İlçe" autoComplete="address-level2" {...text("district")} />
          <TextField id="neighborhood" label="Mahalle" {...text("neighborhood")} />
          <TextAreaField
            id="addressLine"
            label="Açık Adres"
            autoComplete="street-address"
            placeholder="Cadde, sokak, bina ve daire no"
            className="sm:col-span-3"
            {...text("addressLine")}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-2xl font-semibold">Fatura Bilgileri</legend>
        <div role="radiogroup" aria-label="Fatura tipi" className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["bireysel", "Bireysel Fatura"],
              ["kurumsal", "Kurumsal Fatura"],
            ] as const
          ).map(([type, label]) => (
            <label
              key={type}
              className={cn(
                "flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm font-medium",
                value.invoiceType === type ? "border-brass bg-card" : "border-border",
              )}
            >
              <input
                type="radio"
                name="invoiceType"
                className="size-4 accent-(--brass)"
                checked={value.invoiceType === type}
                onChange={() => set("invoiceType", type)}
              />
              {label}
            </label>
          ))}
        </div>
        {value.invoiceType === "bireysel" ? (
          <TextField
            id="tckn"
            label="T.C. Kimlik Numarası (TCKN)"
            inputMode="numeric"
            maxLength={11}
            hint="11 haneli"
            {...text("tckn")}
            onChange={(e) => set("tckn", e.target.value.replace(/\D/g, ""))}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="companyTitle" label="Şirket Ünvanı" className="sm:col-span-2" {...text("companyTitle")} />
            <TextField
              id="taxNumber"
              label="Vergi Numarası"
              inputMode="numeric"
              maxLength={10}
              hint="10 haneli"
              {...text("taxNumber")}
              onChange={(e) => set("taxNumber", e.target.value.replace(/\D/g, ""))}
            />
            <TextField id="taxOffice" label="Vergi Dairesi" {...text("taxOffice")} />
          </div>
        )}
      </fieldset>

      <div className={cn("border-2 bg-secondary p-4", errors["returnPolicyAccepted"] ? "border-destructive" : "border-brass")}>
        <p className="eyebrow text-brass-deep">İade ve Kusur Onayı</p>
        <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            className="mt-1 size-5 shrink-0 accent-(--brass)"
            checked={value.returnPolicyAccepted}
            onChange={(e) => set("returnPolicyAccepted", e.target.checked)}
            aria-describedby={errors["returnPolicyAccepted"] ? "return-policy-error" : undefined}
          />
          <span>{RETURN_POLICY_TEXT}</span>
        </label>
        {errors["returnPolicyAccepted"] ? (
          <p id="return-policy-error" role="alert" className="mt-2 text-xs font-medium text-destructive">
            {errors["returnPolicyAccepted"]}
          </p>
        ) : null}
      </div>

      <button type="submit" className={cn(primaryButton, "w-full sm:w-auto")}>
        Ödeme Adımına Geç
      </button>
    </form>
  );
}

function formatCardNumber(raw: string) {
  return raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function PaymentForm({
  piece,
  buyer,
  onBack,
  onPaid,
}: {
  piece: Piece;
  buyer: BuyerInput;
  onBack: () => void;
  onPaid: (order: OrderSummary) => void;
}) {
  const queryClient = useQueryClient();
  const submit = useServerFn(submitOrder);
  const [card, setCard] = useState<CardInput>(EMPTY_CARD);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);

  const refreshPieces = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["showcase"] }),
      queryClient.invalidateQueries({ queryKey: ["archive"] }),
      queryClient.invalidateQueries({ queryKey: ["piece"] }),
    ]);

  const payment = useMutation({
    mutationFn: (input: CardInput) => submit({ data: { productId: piece.id, buyer, card: input } }),
    onSuccess: async (result) => {
      if (result.ok) {
        // Show the confirmation first: refreshing marks the piece sold, which would replace this screen.
        onPaid(result.order);
        window.scrollTo({ top: 0 });
        void refreshPieces();
        return;
      }
      setFailure(result.message);
      if (result.reason === "unavailable") await refreshPieces();
    },
    onError: () => setFailure("Ödeme işlenirken bir sorun oluştu. Kartınızdan çekim yapılmadı, lütfen tekrar deneyin."),
  });

  const set = (key: keyof CardInput, v: string) => {
    setCard((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => {
      const { [key]: _removed, ...rest } = prev;
      return rest;
    });
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    const result = cardSchema.safeParse(card);
    if (!result.success) {
      setErrors(collectErrors(result.error.issues));
      return;
    }
    payment.mutate(result.data);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="border border-border bg-card p-4 text-sm">
        <p className="eyebrow text-muted-foreground">Teslimat</p>
        <p className="mt-2 font-medium">{buyer.fullName}</p>
        <p className="text-muted-foreground">
          {buyer.addressLine}, {buyer.neighborhood} Mah., {buyer.district} / {buyer.city}
        </p>
        <button type="button" onClick={onBack} className="mt-2 text-xs underline underline-offset-4">
          Bilgileri düzenle
        </button>
      </div>

      <div className="border border-dashed border-brass bg-secondary p-4 text-sm">
        <p className="eyebrow text-brass-deep">Test Ödemesi</p>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          Bu ekran bir ödeme simülasyonudur; kartınızdan gerçek çekim yapılmaz. Sonucu denemek için bir test
          kartı seçebilirsiniz. Numarası 0002 ile biten kartlar reddedilir.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCard({ ...TEST_CARDS.success });
              setErrors({});
            }}
            className="border border-olive px-3 py-2 text-xs font-semibold text-olive hover:bg-olive hover:text-olive-foreground"
          >
            Başarılı test kartını doldur
          </button>
          <button
            type="button"
            onClick={() => {
              setCard({ ...TEST_CARDS.failure });
              setErrors({});
            }}
            className="border border-destructive px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            Başarısız test kartını doldur
          </button>
        </div>
      </div>

      <fieldset className="space-y-4">
        <legend className="font-display text-2xl font-semibold">Kart Bilgileri</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="holder"
            label="Kart Üzerindeki İsim"
            autoComplete="cc-name"
            className="sm:col-span-2"
            value={card.holder}
            error={errors["holder"]}
            onChange={(e) => set("holder", e.target.value)}
          />
          <TextField
            id="number"
            label="Kart Numarası"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            className="sm:col-span-2"
            value={card.number}
            error={errors["number"]}
            onChange={(e) => set("number", formatCardNumber(e.target.value))}
          />
          <TextField
            id="expiry"
            label="Son Kullanma (AA/YY)"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="AA/YY"
            value={card.expiry}
            error={errors["expiry"]}
            onChange={(e) => set("expiry", formatExpiry(e.target.value))}
          />
          <TextField
            id="cvc"
            label="Güvenlik Kodu (CVC)"
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={4}
            value={card.cvc}
            error={errors["cvc"]}
            onChange={(e) => set("cvc", e.target.value.replace(/\D/g, ""))}
          />
        </div>
      </fieldset>

      {failure ? (
        <div role="alert" className="border-2 border-destructive bg-card p-4 text-sm">
          <p className="font-semibold text-destructive">Ödeme tamamlanamadı</p>
          <p className="mt-1 text-foreground">{failure}</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={payment.isPending} className={cn(primaryButton, "gap-2")}>
          <Lock className="size-4" aria-hidden />
          {payment.isPending ? "Ödeme işleniyor…" : `Ödemeyi Onayla (Test) · ${formatTRY(piece.price_try)}`}
        </button>
        <button type="button" onClick={onBack} className="text-sm underline underline-offset-4">
          Geri dön
        </button>
      </div>
    </form>
  );
}

function OrderConfirmation({ order }: { order: OrderSummary }) {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const rows: [string, string][] = [
    ["Sipariş No", order.orderNumber],
    ["Parça", order.productName],
    ["Tutar", `${formatTRY(order.priceTry)} · Kargo Ücretsiz`],
    ["Sipariş Zamanı", formatDateTimeTR(order.createdAt)],
    ["Alıcı", order.fullName],
    ["Telefon", order.phone],
    ["E-posta", order.email],
    ["Kargo Adresi", order.address],
    ["Fatura", order.invoice],
  ];
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <CheckCircle2 className="mx-auto size-10 text-olive" aria-hidden />
        <h1 className="mt-4 text-4xl font-semibold">Siparişiniz Alındı</h1>
        <p className="mt-3 inline-block border border-olive bg-olive px-3 py-1.5 text-sm font-semibold text-olive-foreground">
          {ORDER_STATUS_LABELS[order.status] ?? order.status}
        </p>
      </div>
      <dl className="mt-8 border border-border bg-card">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="grid gap-1 border-b border-border px-5 py-3 last:border-b-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4"
          >
            <dt className="eyebrow pt-0.5 text-muted-foreground">{label}</dt>
            <dd className="text-sm break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{DELIVERY_NOTE}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Teslimattan sonraki 30 dakika içinde, belirtilenler dışında bir hasar fark ederseniz videolu mesajla
        WhatsApp hattımıza bildirin.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {settings.whatsappNumber ? (
          <a
            href={whatsappLink(settings.whatsappNumber, `Merhaba, ${order.orderNumber} numaralı siparişim hakkında yazıyorum.`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 bg-olive px-6 text-sm font-semibold tracking-[0.1em] text-olive-foreground uppercase hover:opacity-90"
          >
            <MessageCircle className="size-4" aria-hidden /> WhatsApp Destek Hattı
          </a>
        ) : null}
        <Link
          to="/"
          className="inline-flex h-12 items-center justify-center border border-foreground px-6 text-sm font-semibold tracking-[0.1em] uppercase hover:bg-foreground hover:text-background"
        >
          Günün Seçkisine Dön
        </Link>
      </div>
    </div>
  );
}

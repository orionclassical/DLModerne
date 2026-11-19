import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
  pixelBasedPreset,
} from "react-email";

export type OrderConfirmationEmailProps = {
  customerName: string;
  orderNumber: string;
  language?: "en" | "de";
  deliveryAddress?: string;
  items: Array<{
    code: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
};

const currency = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

export function OrderConfirmationEmail({
  customerName,
  orderNumber,
  language = "en",
  deliveryAddress,
  items,
}: OrderConfirmationEmailProps) {
  const isGerman = language === "de";
  const totalPrice = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  return (
    <Html lang={language}>
      <Head />
      <Preview>
        {isGerman
          ? `Wir haben Ihre Bestellanfrage erhalten — Nr. ${orderNumber}`
          : `We received your order request — #${orderNumber}`}
      </Preview>
      <Tailwind
        config={{
          presets: [pixelBasedPreset],
          theme: {
            extend: {
              colors: {
                brand: "#1E3A27",
                ink: "#222222",
                muted: "#52665A",
                line: "#E5E7EB",
              },
            },
          },
        }}
      >
        <Body className="m-0 bg-white px-0 py-6 font-sans text-ink">
          <Container className="mx-auto max-w-xl rounded-lg border border-solid border-line bg-white p-8">
            <Section className="mb-7">
              <Row>
                <Column colSpan={2} align="center" className="text-center">
                  <Img
                    src="https://dlmodernebayong.de/img/logo.jpg"
                    width={56}
                    height={56}
                    alt="DL Moderne Bayong logo"
                    className="mr-3 inline-block h-14 w-14 rounded-full object-cover align-middle"
                  />
                  <span className="inline-block align-middle text-[15px] font-bold leading-5 tracking-[0.15em] text-brand">
                    DL MODERNE BAYONG
                  </span>
                </Column>
              </Row>
            </Section>
            <Text className="mt-15 text-xs font-bold tracking-wide text-muted">
              {isGerman ? "BESTELLANFRAGE ERHALTEN" : "ORDER REQUEST RECEIVED"}
            </Text>
            <Heading className="text-[26px] font-bold text-brand">
              {isGerman ? `Vielen Dank, ${customerName}!` : `Thank you, ${customerName}!`}
            </Heading>
            <Text className="text-base leading-6 text-ink">
              {isGerman
                ? "Wir haben Ihre Bestellanfrage erhalten und hoffen, dass Ihnen Ihr Einkauf gefallen hat. Wir kontaktieren Sie, um die Verfügbarkeit zu bestätigen und Ihnen Versanddetails mitzuteilen. Diese E-Mail bestätigt nur den Eingang Ihrer Anfrage und ist keine Rechnung oder Zahlungsbestätigung."
                : "We’ve received your order request and hope you enjoyed shopping with us. We’ll contact you to confirm availability and provide shipping details. This email is a request receipt, not an invoice or payment confirmation."}
            </Text>

            <Section className="my-6 rounded-lg border border-solid border-line bg-white p-4">
              <Text className="mb-2 text-base font-bold text-brand">
                {isGerman ? "Lieferadresse" : "Delivery address"}
              </Text>
              <Text className="text-base leading-6 text-ink">
                {deliveryAddress ||
                  (isGerman
                    ? "Wir bestätigen Ihre Lieferadresse mit Ihnen."
                    : "We’ll confirm your delivery address with you.")}
              </Text>
            </Section>

            <Text className="mb-2 text-base font-bold text-brand">
              {isGerman ? "Ihre Anfrage" : "What you requested"}
            </Text>
            <Section className="my-3 rounded-lg border border-solid border-line bg-white p-4">
              <Text className="font-bold text-brand">
                {isGerman ? `Anfrage Nr. ${orderNumber}` : `Request #${orderNumber}`}
              </Text>
              {items.map((item) => (
                <Text
                  key={item.code}
                  className="text-sm leading-[22px] text-ink"
                >
                  {item.name} ({item.code}) — {currency.format(item.unitPrice)}{" "}
                  {isGerman ? "pro Stück ×" : "each ×"} {item.quantity} ={" "}
                  {currency.format(item.unitPrice * item.quantity)}
                </Text>
              ))}
              <Hr className="my-3 border-line" />
              <Text className="text-base font-bold text-brand">
                {isGerman ? "Produktgesamtpreis (ohne Versand): " : "Product total (shipping excluded): "}
                {currency.format(totalPrice)}
              </Text>
            </Section>

            <Hr className="my-6 border-line" />
            <Text className="mb-2 text-base font-bold text-brand">
              {isGerman ? "Fragen?" : "Need help?"}
            </Text>
            <Text className="text-base leading-6 text-ink">
              {isGerman
                ? "Bei Fragen zu Ihrer Anfrage oder zum Versand kontaktieren Sie uns:"
                : "If you have questions about shipping or your order, contact us:"}
            </Text>
            <Text className="my-1.5 text-sm leading-[22px] text-ink">
              {isGerman ? "Telefon: " : "Phone: "}
              <Link
                href="tel:+4915510305340"
                className="text-brand underline"
              >
                +49 155 10305340
              </Link>
            </Text>
            <Text className="my-1.5 text-sm leading-[22px] text-ink">
              {isGerman ? "E-Mail: " : "Email: "}
              <Link
                href="mailto:dl-moderne-bayong@gmx.de"
                className="text-brand underline"
              >
                dl-moderne-bayong@gmx.de
              </Link>
            </Text>
            <Text className="my-1.5 text-sm leading-[22px] text-ink">
              {isGerman ? "Adresse: " : "Address: "}Landgraf-philipps-Anlage
              52, 64283 Darmstadt, Germany
            </Text>
            <Text className="mt-6 mb-5 text-xs leading-[18px] text-gray-500">
              {isGerman
                ? "Falls Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren."
                : "If you didn’t submit this order request, you can ignore this email."}
            </Text>
            <Section className="mb-7">
              <Row>
                <Column colSpan={2} align="left" className="text-left">
                  <Img
                    src="https://dlmodernebayong.de/img/logo.jpg"
                    width={56}
                    height={56}
                    alt="DL Moderne Bayong logo"
                    className="mr-3 inline-block h-14 w-14 rounded-full object-cover align-middle"
                  />
                  <span className="inline-block align-middle text-[15px] font-bold leading-5 tracking-[0.15em] text-brand">
                    DL MODERNE BAYONG
                  </span>
                </Column>
              </Row>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

const EmailWithPreviewProps = Object.assign(OrderConfirmationEmail, {
  PreviewProps: {
    customerName: "Alex",
    orderNumber: "07",
    language: "en",
    deliveryAddress: "12 Example Street, 64283 Darmstadt, Germany",
    items: [
      { code: "BRM01", name: "Diva", quantity: 1, unitPrice: 130 },
      { code: "BAP02", name: "Luna", quantity: 2, unitPrice: 110 },
    ],
  } satisfies OrderConfirmationEmailProps,
});

export default EmailWithPreviewProps;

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

export type OrderRequestEmailProps = {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  orderNumber: string;
  language?: "en" | "de";
  deliveryAddress?: string;
  customerMessage?: string;
  receiveOffers?: boolean;
  items: Array<{
    code: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
};

export function OrderRequestEmail({
  customerName,
  customerEmail,
  customerPhone,
  orderNumber,
  language = "en",
  deliveryAddress,
  customerMessage,
  receiveOffers,
  items,
}: OrderRequestEmailProps) {
  const isGerman = language === "de";
  const currency = new Intl.NumberFormat(isGerman ? "de-DE" : "en-GB", {
    style: "currency",
    currency: "EUR",
  });
  const totalPrice = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  return (
    <Html lang={language}>
      <Head />
      <Preview>
        {isGerman
          ? `Neue Bestellanfrage von ${customerName} — Nr. ${orderNumber}`
          : `New order request from ${customerName} — #${orderNumber}`}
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
              {isGerman ? "NEUE BESTELLANFRAGE" : "NEW ORDER REQUEST"}
            </Text>
            <Heading className="text-[26px] font-bold text-brand">
              {isGerman ? `Anfrage von ${customerName}` : `Request from ${customerName}`}
            </Heading>
            <Text className="text-base leading-6 text-ink">
              {isGerman
                ? "Ein Käufer hat eine neue Bestellanfrage über den Shop gesendet. Verwenden Sie die Kontaktdaten unten, um Verfügbarkeit und Versanddetails mit ihm abzustimmen."
                : "A buyer has submitted a new order request through the shop. The following are the details they have provided."}
            </Text>

            <Section className="my-6 rounded-lg border border-solid border-line bg-white p-4">
              <Text className="mb-2 text-base font-bold text-brand">
                {isGerman ? "Käuferinformationen" : "Buyer information"}
              </Text>
              <Text className="my-1 text-sm leading-[22px] text-ink">
                <strong>{isGerman ? "Name: " : "Name: "}</strong>{customerName}
              </Text>
              <Text className="my-1 text-sm leading-[22px] text-ink">
                <strong>Email: </strong>
                <Link href={`mailto:${customerEmail}`} className="text-brand underline">
                  {customerEmail}
                </Link>
              </Text>
              <Text className="my-1 text-sm leading-[22px] text-ink">
                <strong>{isGerman ? "Telefon: " : "Phone: "}</strong>
                {customerPhone ? (
                  <Link href={`tel:${customerPhone}`} className="text-brand underline">
                    {customerPhone}
                  </Link>
                ) : (
                  isGerman ? "Nicht angegeben" : "Not provided"
                )}
              </Text>
              <Text className="my-1 text-sm leading-[22px] text-ink">
                <strong>{isGerman ? "Lieferdetails: " : "Delivery details: "}</strong>
                {deliveryAddress ||
                  (isGerman ? "Nicht angegeben" : "Not provided")}
              </Text>
              {customerMessage && (
                <Text className="my-1 text-sm leading-[22px] text-ink">
                  <strong>{isGerman ? "Nachricht: " : "Message: "}</strong>
                  {customerMessage}
                </Text>
              )}
              <Text className="my-1 text-sm leading-[22px] text-ink">
                <strong>{isGerman ? "E-Mail-Angebote: " : "Email offers: "}</strong>
                {receiveOffers
                  ? (isGerman ? "Ja" : "Yes")
                  : (isGerman ? "Nein" : "No")}
              </Text>
            </Section>

            <Text className="mb-2 text-base font-bold text-brand">
              {isGerman ? "Angefragte Produkte" : "Requested products"}
            </Text>
            <Section className="my-3 rounded-lg border border-solid border-line bg-white p-4">
              <Text className="font-bold text-brand">
                {isGerman ? `Anfrage Nr. ${orderNumber}` : `Request No. ${orderNumber}`}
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
                {isGerman ? "Produktgesamtpreis: " : "Product total: "}
                {currency.format(totalPrice)}
              </Text>
            </Section>

            <Hr className="my-6 border-line" />
            <Text className="mt-6 mb-5 text-xs leading-[18px] text-gray-500">
              {isGerman
                ? "Diese Anfrage wurde über den DL Moderne Bayong-Shop eingereicht."
                : "This request was submitted through the DL Moderne Bayong shop."}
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

export function OrderRequestEmailPreview() {
  return (
    <OrderRequestEmail
      customerName="Maria Schneider"
      customerEmail="maria.schneider@example.com"
      customerPhone="+49 151 23456789"
      orderNumber="42"
      language="en"
      deliveryAddress="Landgraf-philipps-Anlage 52, 64283 Darmstadt, Germany"
      customerMessage="Please confirm whether the bag is available before arranging delivery."
      receiveOffers
      items={[
        {
          code: "BAY-001",
          name: "Classic Bayong Bag",
          quantity: 2,
          unitPrice: 59,
        },
        {
          code: "BAY-002",
          name: "Mini Woven Bag",
          quantity: 1,
          unitPrice: 39,
        },
      ]}
    />
  );
}

export default OrderRequestEmailPreview;

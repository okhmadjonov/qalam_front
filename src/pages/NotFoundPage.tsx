import { ButtonLink } from "@/components/ui";

import { StatusPage } from "./StatusPage";

export default function NotFoundPage() {
  return (
    <StatusPage
      code="404"
      title="Sahifa topilmadi"
      description="Bu sahifa mavjud emas yoki boshqa joyga ko'chirilgan. Balki katalogdan qidirib ko'rarsiz?"
      action={<ButtonLink to="/catalog">Katalogga o'tish</ButtonLink>}
    />
  );
}

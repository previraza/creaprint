import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { Tailwind } from "@react-email/tailwind";

interface WelcomeProps {
  name: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export default function Welcome({ name }: WelcomeProps) {
  return (
    <Html>
      <Head />
      <Preview>Bienvenue sur Creaprint!</Preview>
      <Tailwind>
        <Body className="bg-gray-50 font-sans">
          <Container className="max-w-2xl mx-auto px-4 py-8">
            <Section className="bg-white rounded-lg p-8 shadow">
              <Text className="text-2xl font-bold text-gray-900 mb-4">
                Bienvenue sur Creaprint, {name}!
              </Text>
              <Text className="text-base text-gray-600 mb-6 leading-relaxed">
                Nous sommes heureux de vous accueillir. Vous pouvez maintenant commencer
                à créer vos brochures, dépliants et autres matériels marketing.
              </Text>
              <Hr className="my-6 border-gray-200" />
              <Text className="text-xl font-bold text-gray-900 mb-4">
                Pour commencer:
              </Text>
              <ul className="mb-6 pl-6 space-y-2">
                <li className="text-base text-gray-600">
                  Visitez votre{" "}
                  <Link href={`${baseUrl}/`} className="text-blue-500 font-medium">
                    tableau de bord
                  </Link>
                </li>
                <li className="text-base text-gray-600">
                  Créez votre premier projet
                </li>
                <li className="text-base text-gray-600">
                  Explorez nos templates
                </li>
              </ul>
              <Button
                href={`${baseUrl}/`}
                className="bg-blue-500 text-white px-6 py-3 rounded-md text-center font-medium hover:bg-blue-600"
              >
                Aller au tableau de bord
              </Button>
              <Hr className="my-6 border-gray-200" />
              <Text className="text-xs text-gray-500">
                Besoin d'aide?{" "}
                <Link href={`${baseUrl}/docs`} className="text-blue-500 font-medium">
                  Consultez notre documentation
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

Welcome.PreviewProps = {
  name: "Jean Dupont",
} as WelcomeProps;

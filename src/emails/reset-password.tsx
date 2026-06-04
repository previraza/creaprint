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

interface ResetPasswordProps {
  url: string;
}

export default function ResetPassword({ url }: ResetPasswordProps) {
  return (
    <Html>
      <Head />
      <Preview>Réinitialiser votre mot de passe</Preview>
      <Tailwind>
        <Body className="bg-gray-50 font-sans">
          <Container className="max-w-2xl mx-auto px-4 py-8">
            <Section className="bg-white rounded-lg p-8 shadow">
              <Text className="text-2xl font-bold text-gray-900 mb-4">
                Réinitialiser votre mot de passe
              </Text>
              <Text className="text-base text-gray-600 mb-6 leading-relaxed">
                Cliquez sur le bouton ci-dessous pour réinitialiser votre mot de passe:
              </Text>
              <Button
                href={url}
                className="bg-blue-500 text-white px-6 py-3 rounded-md text-center font-medium hover:bg-blue-600"
              >
                Réinitialiser le mot de passe
              </Button>
              <Text className="text-sm text-gray-600 mt-6 mb-2">
                Ou copiez ce lien:
              </Text>
              <Link href={url} className="text-blue-500 break-all">
                {url}
              </Link>
              <Hr className="my-6 border-gray-200" />
              <Text className="text-xs text-gray-500">
                Ce lien expire dans 1h.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

ResetPassword.PreviewProps = {
  url: "https://creaprint.app/reset?token=test123",
} as ResetPasswordProps;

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

interface InviteOrganizationProps {
  url: string;
  organizationName: string;
  inviterName: string;
}

export default function InviteOrganization({
  url,
  organizationName,
  inviterName,
}: InviteOrganizationProps) {
  return (
    <Html>
      <Head />
      <Preview>Vous êtes invité à rejoindre {organizationName}</Preview>
      <Tailwind>
        <Body className="bg-gray-50 font-sans">
          <Container className="max-w-2xl mx-auto px-4 py-8">
            <Section className="bg-white rounded-lg p-8 shadow">
              <Text className="text-2xl font-bold text-gray-900 mb-4">
                Vous êtes invité à rejoindre {organizationName}
              </Text>
              <Text className="text-base text-gray-600 mb-6 leading-relaxed">
                {inviterName} vous a invité à rejoindre{" "}
                <span className="font-semibold">{organizationName}</span> sur Creaprint.
              </Text>
              <Button
                href={url}
                className="bg-blue-500 text-white px-6 py-3 rounded-md text-center font-medium hover:bg-blue-600"
              >
                Accepter l'invitation
              </Button>
              <Text className="text-sm text-gray-600 mt-6 mb-2">
                Ou copiez ce lien:
              </Text>
              <Link href={url} className="text-blue-500 break-all">
                {url}
              </Link>
              <Hr className="my-6 border-gray-200" />
              <Text className="text-xs text-gray-500">
                Cette invitation expire dans 7 jours.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

InviteOrganization.PreviewProps = {
  url: "https://creaprint.app/invite?token=test123",
  organizationName: "Acme Corp",
  inviterName: "Marie Dubois",
} as InviteOrganizationProps;

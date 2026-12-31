import { Center } from '@astryxdesign/core/Center';
import { VStack } from '@astryxdesign/core/Layout';
import { Card } from '@astryxdesign/core/Card';
import { Heading, Text } from '@astryxdesign/core/Text';

interface AuthFrameProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function AuthFrame({ title, description, children }: AuthFrameProps) {
  return (
    <Center axis="both" padding={6} minHeight="100vh" width="100%">
      <VStack gap={4} hAlign="center" width="100%" maxWidth={400}>
        <VStack gap={1} hAlign="center">
          <Text type="supporting" color="secondary">
            VANVITA Wellbeing
          </Text>
          <Heading level={1}>{title}</Heading>
          {description ? (
            <Text color="secondary">{description}</Text>
          ) : null}
        </VStack>
        <Card padding={8} width="100%">
          {children}
        </Card>
      </VStack>
    </Center>
  );
}

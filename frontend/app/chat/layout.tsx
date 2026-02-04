import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Chat | Todo App',
  description: 'Chat with AI to manage your tasks using natural language',
};

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

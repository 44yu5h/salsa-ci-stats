import {
  AssistantRuntimeProvider,
  useLocalRuntime,
  ThreadPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  AssistantIf,
} from '@assistant-ui/react';
import { Button } from '@heroui/react';
import { LuSend } from 'react-icons/lu';
import { HashLoader } from 'react-spinners';
import MarkdownIt from 'markdown-it';
import highlightjs from 'markdown-it-highlightjs';
import 'highlight.js/styles/foundation.css';

import NavigationBar from '@/components/NavigationBar';
import { ChatApiAdapter } from '@/services/chatAdapter';

const md = new MarkdownIt({
  breaks: true,
  linkify: true,
  typographer: true,
  html: true,
}).use(highlightjs);

const MarkdownText = ({ text }: { text: string }) => (
  <div
    dangerouslySetInnerHTML={{ __html: md.render(text) }}
    className='markdown-body'
  />
);

function Thread() {
  return (
    <ThreadPrimitive.Root className='flex flex-col h-full'>
      <ThreadPrimitive.Viewport className='flex-1 overflow-y-auto py-6 px-10'>
        <ThreadPrimitive.Empty>
          <div className='flex flex-col items-center justify-center h-full text-center p-8'>
            <h2 className='text-2xl font-semibold text-slate-800 mb-2'>
              How can I help you?
            </h2>
            <p className='text-slate-500 max-w-md'>
              Ask about salsa-ci.yml files, CI pipelines, or Debian packaging.
            </p>
          </div>
        </ThreadPrimitive.Empty>

        <ThreadPrimitive.Messages
          components={{
            UserMessage: () => (
              <MessagePrimitive.Root className='flex mb-6 justify-end'>
                <div className='bg-primary text-white rounded-3xl px-4 py-2'>
                  <MessagePrimitive.Content />
                </div>
              </MessagePrimitive.Root>
            ),
            AssistantMessage: () => (
              <MessagePrimitive.Root className='mb-8 mr-6'>
                <div className='prose prose-slate max-w-none'>
                  <MessagePrimitive.Content
                    components={{ Text: MarkdownText }}
                  />
                  <AssistantIf
                    condition={({ message }) =>
                      message.status?.type === 'running' &&
                      message.content.length === 0
                    }
                  >
                    <div className='opacity-60'>
                      <HashLoader size={24} speedMultiplier={1.7} />
                    </div>
                  </AssistantIf>
                </div>
              </MessagePrimitive.Root>
            ),
          }}
        />
      </ThreadPrimitive.Viewport>

      <div className='border-t border-slate-200 p-4 bg-white/50'>
        <ComposerPrimitive.Root className='flex items-end gap-3'>
          <ComposerPrimitive.Input
            placeholder='Ask about salsa-ci.yml...'
            className='flex-1 resize-none border border-purple-300/30 rounded-3xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-800/10 bg-white min-h-[48px] max-h-[200px]'
            rows={1}
          />
          <ComposerPrimitive.Send asChild>
            <Button isIconOnly radius='full' size='lg' color='primary'>
              <LuSend className='w-5 h-5 ' />
            </Button>
          </ComposerPrimitive.Send>
        </ComposerPrimitive.Root>
      </div>
    </ThreadPrimitive.Root>
  );
}

export default function ChatScreen() {
  const runtime = useLocalRuntime(ChatApiAdapter);

  return (
    <div className='min-h-screen bg-grid-light'>
      <NavigationBar />
      <main className='container text-center mx-auto xl:px-6 pt-4'>
        <div className='mb-6'>
          <h1 className='text-4xl font-bold text-primary mb-2'>
            Salsa CI Assistant
          </h1>
          <p className='text-md text-slate-600'>
            Build{' '}
            <code className='bg-slate-200 px-1 py-0.5 rounded text-xs'>
              salsa-ci.yml
            </code>{' '}
            files or ask about Salsa CI repo
          </p>
        </div>

        <div className='bg-white/65 backdrop-blur-[1px] rounded-[38px] text-start shadow-lg overflow-hidden mx-auto w-full max-w-5xl'>
          <AssistantRuntimeProvider runtime={runtime}>
            <div className='h-[calc(100vh-260px)] min-h-[500px]'>
              <Thread />
            </div>
          </AssistantRuntimeProvider>
        </div>

        <p className='text-sm text-slate-500 mt-6'>
          Context from{' '}
          <a
            href='https://salsa.debian.org/salsa-ci-team/pipeline'
            target='_blank'
            rel='noopener noreferrer'
            className='text-slate-500 underline'
          >
            salsa-ci-team/pipeline
          </a>
        </p>
      </main>
    </div>
  );
}

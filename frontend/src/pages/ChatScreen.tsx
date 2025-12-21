import NavigationBar from '@/components/NavigationBar';

export default function ChatScreen() {
  return (
    <div className='min-h-screen bg-grid-light'>
      <NavigationBar />
      <main className='container text-center mx-auto pt-12 pb-16'>
        <div className='mb-6'>
          <h1 className='text-4xl font-bold text-primary mb-2'>
            Salsa CI Assistant
          </h1>
          <p className='text-md text-slate-600'>
            Build{' '}
            <code className='bg-slate-200 px-1 py-0.5 text-xs'>
              salsa-ci.yml
            </code>{' '}
            files or ask about Salsa CI repo
          </p>
        </div>

        <div className='bg-black/20 rounded-3xl'>
          <div className='h-[600px] flex flex-col items-center justify-center'>
            Chat coming soon!
          </div>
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

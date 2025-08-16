import { Card, CardBody, Button } from '@heroui/react';
import { ReactNode } from 'react';

interface ActionButtonProps {
  icon: ReactNode;
  onPress?: () => void;
}

interface CustomCardProps {
  hasHeader?: boolean;
  hasBody?: boolean;
  isBodyCardTransparent?: boolean | 'true&p-0';
  title?: string;
  description?: string;
  children?: ReactNode;
  actions?: ActionButtonProps[];
  headerContent?: ReactNode; // any additional content in the header
}

export default function CustomCard({
  hasHeader = true,
  hasBody = true,
  isBodyCardTransparent = false,
  title,
  description,
  children,
  actions,
  headerContent,
}: CustomCardProps) {
  return (
    <div className='container mx-auto px-6 py-12'>
      <Card className='rounded-[38px] bg-[rgba(255,255,255,0.35)] shadow-none'>
        <div className='p-4'>
          {/* card header */}
          {hasHeader && (
            <div className='pl-3 pr-2 flex w-full justify-between gap-2'>
              <div className='gap-3 align-middle'>
                <p className='text-xl font-bold text-slate-900'>{title}</p>
                <p className='text-slate-600 text-sm'>{description}</p>
              </div>
              {/* Header actions */}
              {headerContent}
              {actions && (
                <div className='flex gap-2 align-middle'>
                  {actions.map((action, index) => (
                    <Button
                      key={index}
                      isIconOnly
                      className='bg-[rgba(255,255,255,0.65)]'
                      radius='full'
                      size='lg'
                      onPress={action.onPress}
                    >
                      <div className='scale-90'>{action.icon}</div>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* card body */}
          {hasBody && children && (
            <Card
              className={`mt-4 shadow-none z-10 rounded-[30px] ${
                isBodyCardTransparent ? 'bg-transparent' : 'bg-white'
              }`}
            >
              <CardBody
                className={
                  isBodyCardTransparent && isBodyCardTransparent === 'true&p-0'
                    ? 'p-0'
                    : 'p-6'
                }
              >
                {children}
              </CardBody>
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
}

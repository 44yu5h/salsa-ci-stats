import { Card, CardBody, Button } from '@heroui/react';
import { ReactNode } from 'react';

interface ActionButtonProps {
  icon: ReactNode;
  onPress?: () => void;
}

interface SwitchCardButtonProps {
  icon?: ReactNode;
  label: string;
  isSelected: boolean;
  onPress: () => void;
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
  switchCardButtons?: SwitchCardButtonProps[];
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
  switchCardButtons,
}: CustomCardProps) {
  return (
    <div className='container mx-auto lg:px-6 py-12'>
      <div className='grid w-full grid-cols-[1fr,auto] items-stretch lg:gap-4 [&>*]:min-w-0'>
        <Card className='rounded-[38px] bg-[rgba(255,255,255,0.35)] shadow-none backdrop-blur-sm'>
          <div className='p-4'>
            {/* card header */}
            {hasHeader && (
              <div className='pl-3 pr-2 flex w-full justify-between gap-2'>
                <div className='gap-3 align-middle'>
                  <p className='text-xl font-bold text-slate-900'>{title}</p>
                  <p className='text-slate-600 text-sm hidden lg:block'>
                    {description}
                  </p>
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
                        size='md'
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
              <div className='flex-1 min-w-0'>
                <Card
                  className={`w-full mt-4 shadow-none z-10 rounded-[30px] ${
                    isBodyCardTransparent ? 'bg-transparent' : 'bg-white'
                  }`}
                >
                  <CardBody
                    className={
                      isBodyCardTransparent &&
                      isBodyCardTransparent === 'true&p-0'
                        ? 'p-0'
                        : 'p-6'
                    }
                  >
                    {children}
                  </CardBody>
                </Card>
              </div>
            )}
          </div>
        </Card>
        {/* Toggle buttons */}
        {switchCardButtons && (
          <div className='flex flex-col gap-2 p-4 justify-start bg-[rgba(255,255,255,0.35)] rounded-full backdrop-blur-sm md:hidden'>
            {switchCardButtons.map((button, index) => (
              <Button
                key={index}
                startContent={
                  button.icon ? (
                    <span className='rotate-90'>{button.icon}</span>
                  ) : null
                }
                variant={button.isSelected ? 'solid' : 'flat'}
                className={`w-0 flex-1 rounded-[38px] bg-transparent text-md [writing-mode:vertical-lr] gap-4 min-w-12 overflow-hidden whitespace-nowrap ${
                  button.isSelected ? 'bg-[rgba(255,255,255,1)]' : ''
                }`}
                onPress={button.onPress}
              >
                {button.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

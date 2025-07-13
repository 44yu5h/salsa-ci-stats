import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Avatar,
  Chip,
  Divider,
} from '@heroui/react';
import { BsFillChatLeftTextFill } from 'react-icons/bs';
import MarkdownIt from 'markdown-it';

import { type MergeRequest } from '@/services/mergeRequestService';

interface MergeRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  mergeRequest: MergeRequest | null;
}

const MergeRequestModal = ({
  isOpen,
  onClose,
  mergeRequest,
}: MergeRequestModalProps) => {
  if (!mergeRequest) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const gitlabMergeRequestUrl = `https://salsa.debian.org/salsa-ci-team/pipeline/-/merge_requests/${mergeRequest.iid}`;

  // Parse markdown description to HTML
  const md = new MarkdownIt({
    breaks: true,
    linkify: true,
    typographer: true,
    html: true,
  });
  const parsedDescription = mergeRequest.description
    ? md.render(mergeRequest.description)
    : '';

  return (
    <Modal
      hideCloseButton
      isOpen={isOpen}
      size='4xl'
      className='rounded-[24px] pb-4'
      scrollBehavior='inside'
      onClose={onClose}
    >
      <ModalContent>
        <ModalHeader className='flex flex-col gap-4 bg-zinc-100 p-6 rounded-t-[24px]'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-4 flex-wrap'>
              <div className='flex items-center gap-4'>
                <Avatar
                  src={mergeRequest.author_avatar_url}
                  name={mergeRequest.author_name}
                  size='lg'
                />
                <div className='flex flex-col'>
                  <span className='text-md font-bold'>
                    {mergeRequest.author_name}
                  </span>
                  <span className='text-md text-zinc-400'>
                    @{mergeRequest.author_username}
                  </span>
                </div>
              </div>
            </div>
            <div className='flex items-center gap-6'>
              <div className='flex flex-col items-center text-sm'>
                <span className='text-zinc-500'>
                  Created at: {formatDate(mergeRequest.created_at)}
                </span>
                <span className='text-default-500'>
                  Merged at: {formatDate(mergeRequest.merged_at)}
                </span>
              </div>
              <div className='flex items-center gap-2 text-default-500'>
                <span>{mergeRequest.user_notes_count || 0}</span>
                <BsFillChatLeftTextFill size={22} />
              </div>
              <Chip variant='solid' size='lg' color={'secondary'}>
                !{mergeRequest.iid}
              </Chip>
            </div>
          </div>
          <h2 className='text-xl font-bold flex-1 pr-4'>
            {mergeRequest.title}
          </h2>
        </ModalHeader>

        <Divider />

        <ModalBody className='py-6 mx-2'>
          {mergeRequest.description ? (
            <div>
              <h3 className='text-md font-bold mb-3'>Description</h3>
              <div
                dangerouslySetInnerHTML={{ __html: parsedDescription }}
                className='markdown-body'
              />
            </div>
          ) : (
            <div>
              <h3 className='text-md font-bold mb-3'>Description</h3>
              <span className='text-default-400'>No description added.</span>
            </div>
          )}
        </ModalBody>

        <ModalFooter>
          <Button radius='full' size='lg' variant='bordered' onPress={onClose}>
            Close
          </Button>
          <Button
            radius='full'
            size='lg'
            as='a'
            href={gitlabMergeRequestUrl}
            target='_blank'
            className='bg-tint bg-opacity-70 font-medium'
          >
            See on Salsa
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MergeRequestModal;

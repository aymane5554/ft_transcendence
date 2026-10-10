import Image from "next/image";
import { useState } from "react";
import { ConversationClass } from "./sidebar";
import {Message} from "./conversation";
import {sendMessage} from "../lib/libconv";
import MessagesBlock from "./messages_block";
import ConvLoading from "./conv_loading";
import { ACCEPTED_FILE_TYPES, isAllowedFile } from "../lib/file-validation";
import { set_toast } from "@/utils/toast";
import type { ChatUser } from "../page";
import { Link } from "react-aria-components";

class Uploads {
  constructor(public id: string, public progress: number, public files: FileList) {}
}

export default function MobileConversation({ user, isLoading, socketRef, conversation, messages, setMessages, setConversation, status, setNews, dbRef, messagessRef }: {
  user: ChatUser | null;
  isLoading: boolean;
  socketRef: React.RefObject<WebSocket | null>; conversation: ConversationClass | null;
  messages: Map<string, Message[]>;
  setMessages: React.Dispatch<React.SetStateAction<Map<string, Message[]>>>;
  setConversation: React.Dispatch<React.SetStateAction<ConversationClass | null>>;
  status: Map<string, string>;
  setNews: React.Dispatch<React.SetStateAction<Map<string, number>>>;
  dbRef: React.RefObject<any | null>;
  messagessRef: React.RefObject<Map<string, Message[]>>;
 })
  {
  const [inputMessage, setInputMessage] = useState<string>('');
  const [uploads, setUploads] = useState<Uploads[]>([]);

  if (!conversation || !user) {
    return (
      <></>
    );
  } 

  const handleSubmit: React.SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    if (isLoading) return;
    sendMessage(conversation, inputMessage, socketRef, setInputMessage, user.user_id);
  };

  const handleBackClick = () => {
    setConversation(null);
  };

  const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const input = e.currentTarget;
    const files = input.files;
    if (files && files.length > 0) {
      const invalidFile = Array.from(files).find((file) => !isAllowedFile(file));
      if (invalidFile) {
        set_toast(`Unsupported file type: ${invalidFile.name}`, 0);
        input.value = '';
        return;
      }
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      formData.append('receiver_id', conversation.receiverId);
      formData.append('conv_id', conversation.id);
      const uploadId = crypto.randomUUID();
      try {
        const data = await new Promise<Array<{file_id: string, sender_id: string, receiver_id: string, file_size: number, file_type: string, media_type: string, title: string | null}>>((resolve, reject) => {
          const request = new XMLHttpRequest();
          setUploads([...uploads, new Uploads(uploadId, 0, files)]);
          request.open('POST', `${process.env.NEXT_PUBLIC_UPLOAD_URL}/upload-messages`);
          request.withCredentials = true;
          request.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
              const progress = Math.round((event.loaded / event.total) * 100);
              setUploads((prevUploads) => {
                const newUploads = [...prevUploads];
                for (let i = 0; i < newUploads.length; i++) {
                  if (newUploads[i].id === uploadId) {
                    newUploads[i].progress = progress;
                    break;
                  }
                }
                return newUploads;
              });
            }
          });
          request.addEventListener('load', () => {
            if (request.status >= 200 && request.status < 300) {
              try {
                resolve(JSON.parse(request.responseText));
              } catch {
                reject(new Error('Invalid upload response'));
              }
            } else {
              reject(new Error(`Upload failed with status ${request.status}`));
            }
          });
          request.addEventListener('error', () => reject(new Error('Upload request failed')));
          request.send(formData);
        });
        setUploads((prevUploads) => {
          const newUploads = [...prevUploads];
          for (let i = 0; i < newUploads.length; i++) {
            if (newUploads[i].id === uploadId) {
              newUploads[i].progress = 100;
              break;
            }
          }
          return newUploads;
        });
        console.log('Files uploaded successfully:', data);
        for (let i = 0; i < data.length; i++) {
          const filetype = data[i].media_type.substring(0, data[i].media_type.indexOf('/'));
          console.log('Sending message for file:', data[i].file_id, 'with type:', filetype);
          socketRef.current?.send(JSON.stringify({
            type: filetype,
            content: data[i].file_id,
            title: data[i].title ?? null,
            conv_id: conversation.id,
            sender_id: conversation.senderId,
            receiver_id: conversation.receiverId,
          }));
        }
      } catch (error) {
        console.error('Error uploading files:', error);
        set_toast(error instanceof Error ? error.message : 'Unable to upload files', 0);
      } finally {
        input.value = '';
        setUploads((prevUploads) => prevUploads.filter(upload => upload.id !== uploadId));
      }
    }
  };

  const textareaOnKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isLoading) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      sendMessage(conversation, inputMessage, socketRef, setInputMessage, user.user_id);
    }
  }
  const textareaOnChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value[e.target.value.length - 1] === '\n' && e.target.value.length == 1)
      return ;
    setInputMessage(e.target.value);
  };

  return (
    <div className={`flex flex-1 min-h-0 min-w-0 flex-col bg-white ${conversation ? 'w-full' : 'hidden'}`}>
      <div className="flex flex-col border-b border-[#cacaca] bg-white shadow-sm py-4 px-4">
        <div className="flex flex-row bg-white mb-4 ">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"  onClick={handleBackClick} fill="#1f2937" className="bi bi-arrow-left-short self-center rounded-md mr-2 w-8 h-8 cursor-pointer hover:bg-[#f0f0f0]" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M12 8a.5.5 0 0 1-.5.5H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H11.5a.5.5 0 0 1 .5.5"/>
          </svg>
          <Image src={conversation.image} alt="Avatar" width={50} height={50} unoptimized className="h-12 w-12 rounded-md object-cover" />
          <div className="ml-3 flex min-w-0 flex-col">
            <h1 className="text-lg font-semibold text-slate-800">{conversation?.name}</h1>
            {
              (status.get(conversation.id) === 'online') ? (
                  <span className="flex flex-row text-xs w-fit text-[#57b37a] bg-[#c2e9d4] rounded-full px-2 py-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill="currentColor" className="bi bi-circle-fill self-center mr-1" viewBox="0 0 16 16">
                      <circle cx="8" cy="8" r="8"/>
                    </svg>
                    {status.get(conversation.id)}
                    </span>
                ) : (
                  <span className="flex flex-row text-xs text-slate-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" fill="currentColor" className="bi bi-circle-fill self-center mr-1" viewBox="0 0 16 16">
                      <circle cx="8" cy="8" r="8"/>
                    </svg>
                    {status.get(conversation.id)}
                    </span>
              )
            }
          </div>
          <span className="ml-2 h-fit inline-flex items-center rounded-md bg-[#c2e9d4] px-2 py-0.5 text-[0.8em] font-medium text-[#0e6245]">
            <svg xmlns="http://www.w3.org/2000/svg" width="0.8em" height="0.8em" fill="currentColor" className="mr-1" viewBox="0 0 16 16">
              <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z" />
            </svg>
            {conversation?.rating.toFixed(1)}
          </span>
        </div>
        {
          (user.role !== 'pharmacy') ?
          (
            <Link href={`/profile/pharmacy/${conversation.phId}`} className="self-center flex flex-col items-center cursor-pointer w-full h-fit ml-auto border-1 border-[#cacaca] rounded-md bg-white px-3 py-1 text-md font-medium text-[#0e6245]">
              View Pharmacy
            </Link>
          ) : (<></>)
        }
      </div>
      {isLoading ? (
        <ConvLoading />
      ) : (
        <MessagesBlock socketRef={socketRef} conversation={conversation} messages={messages} setMessages={setMessages} status={status} setNews={setNews} dbRef={dbRef} messagessRef={messagessRef} uploads={uploads} user={user} />
      )}
      <div className="flex min-w-0 items-center justify-between gap-3 border-t border-[#cacaca] bg-white p-3">
        <div className="flex flex-1 min-w-0 items-center rounded-lg border border-slate-300 bg-white px-2 py-1 shadow-sm">
          <form id="msg-form" className="flex flex-1 min-w-0 items-center gap-2" onSubmit={(e) => handleSubmit(e)}>
            <textarea disabled={isLoading} className="flex-1 field-sizing-content min-h-[1lh] max-h-[5lh] resize-none border-none bg-transparent px-3 py-2 text-base text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60" value={inputMessage} onChange={(e) => { textareaOnChange(e); }} onKeyDown={(e) => { textareaOnKeyDown(e); }} name="msg" placeholder="Type your message..." required />
            <button type="submit" disabled={isLoading} className="rounded-md bg-[#0e6245] p-2.5 text-white transition hover:bg-[#0a4b35] disabled:cursor-not-allowed disabled:opacity-60">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="white">
                <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
              </svg>
            </button>
          </form>
        </div>
        <form id="sendfile">
          <input type="file" id="file-input" name="files" className="hidden" accept={ACCEPTED_FILE_TYPES} onChange={(e) => handleFileChange(e)} multiple disabled={isLoading} />
          <label htmlFor={isLoading ? undefined : 'file-input'} className={`inline-flex items-center justify-center rounded-md p-2 transition ${isLoading ? 'pointer-events-none opacity-60' : 'cursor-pointer hover:bg-slate-100'}`}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                shapeRendering="geometricPrecision"
                textRendering="geometricPrecision"
                imageRendering="optimizeQuality"
                fillRule="evenodd"
                clipRule="evenodd"
                viewBox="0 0 397 511.92"
                className="h-5 w-5"
              >
                <path
                  fillRule="nonzero"
                  fill="#0e6245"
                  d="M370.42 212.78c4.94-6.51 14.23-7.78 20.73-2.85 6.51 4.94 7.78 14.23 2.84 20.73L216.08 464.63c-20.06 26.3-49.03 42.03-79.53 46.18-30.03 4.09-61.64-3.04-87.78-22.38a15.67 15.67 0 0 1-2.56-1.94c-25.65-20.04-41.01-48.64-45.1-78.71-4.09-30.05 3.06-61.66 22.39-87.79.53-.88 1.16-1.71 1.86-2.47L239.33 36.15c16.39-19.23 34.57-31.3 54.79-34.97 20.41-3.71 41.94 1.25 64.75 16.18l.97.69.26.2.03.02c10.88 8.4 19.01 17.76 24.58 27.84 5.98 10.85 8.96 22.5 9.17 34.68.27 16.39-3.62 30.03-9.87 42.56-5.75 11.55-13.57 22.01-21.92 32.99l-198.2 260.67c-8.38 11.02-20.48 17.61-33.2 19.34-12.16 1.66-24.98-1.14-35.71-8.75-.96-.57-1.86-1.25-2.69-2.05-10.23-8.32-16.36-19.95-18.03-32.15-1.71-12.69 1.4-26.09 9.76-37.09L255.26 131.1c4.93-6.5 14.22-7.77 20.73-2.84 6.5 4.94 7.77 14.23 2.84 20.73L107.59 374.2c-3.4 4.48-4.66 10-3.95 15.26.71 5.22 3.4 10.17 7.86 13.56l.05.05c4.46 3.36 9.96 4.61 15.2 3.9 5.23-.71 10.18-3.39 13.57-7.85l198.2-260.67c7.26-9.55 14.07-18.66 18.9-28.34 4.33-8.68 7.02-17.98 6.85-28.86-.12-7.25-1.94-14.25-5.57-20.85-3.56-6.45-8.94-12.61-16.3-18.34-16.01-10.43-30.3-14.04-43.06-11.73-13.02 2.37-25.5 11.03-37.5 25.07L48.04 336.59c-15.1 19.85-20.69 44.13-17.55 67.24 3.08 22.65 14.58 44.16 33.77 59.22.75.46 1.47 1 2.14 1.62 19.67 14.5 43.51 19.85 66.21 16.76 22.67-3.08 44.19-14.61 59.24-33.82.48-.76 1.03-1.48 1.65-2.17l176.92-232.66z"
                />
              </svg>
          </label>
        </form>
      </div>
    </div>
  );
}

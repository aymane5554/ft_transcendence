import {Message} from "./conversation";

export function MessageContent({ message }: { message: Message }) {
    if (message.type === "chat")
    {
        return (<>{message.content}</>);
    }
    else if (message.type === "image")
    {
        return (<img src={`http://localhost:8000/file/${message.content}`} alt="Shared" />);
    }
    else if (message.type === "audio")
    {
        return (<audio controls src={`http://localhost:8000/file/${message.content}`} />);
    }
}
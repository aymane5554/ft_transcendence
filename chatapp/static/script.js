const msgForm = document.getElementById('msg-form');
const userId = localStorage.getItem('user_id');

const h1 = document.createElement('h1');
h1.textContent = `User ID: ${userId}`;
document.body.appendChild(h1);

msgForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage();
});

const socket = new WebSocket(`/ws/chat`);

socket.addEventListener('open', (event) => {
    console.log('Connected to WebSocket server');
});

socket.addEventListener('message', (event) => {
    console.log('Message from server:', event.data);
    const data = JSON.parse(event.data);
    if (data.type === 'chat') {
        const messagesList = document.getElementById('messages');
        const newMessage = document.createElement('li');
        newMessage.textContent = data.content;
        messagesList.appendChild(newMessage);
    }
    else if (data.type === 'error') {
        console.error('Error:', data.text);
    }
    else if (data.type === 'info') {
        console.log('Info:', data.text);
    }
});

socket.addEventListener('error', (error) => {
    console.error('WebSocket Error:', error);
});

socket.addEventListener('close', (event) => {
    console.log(`Connection closed. Code: ${event.code}, Reason: ${event.reason}`);
});

function sendMessage() {
    const msgInput = document.querySelector('input[name="msg"]');
    const recieverInput = document.querySelector('input[name="reciever_id"]');
    const message = msgInput.value;
    const recieverId = recieverInput.value;
    if (message && recieverId) {
        const data = { type: "chat", reciever_id: recieverId, sender_id: userId, content: message };
        socket.send(JSON.stringify(data));
        msgInput.value = '';
        const messagesList = document.getElementById('messages');
        const newMessage = document.createElement('li');
        newMessage.textContent = "me: " + message;
        messagesList.appendChild(newMessage);

    }
}
var repsonse = await fetch("/id");
var data = await repsonse.json();
var userId = data.id;

const msgForm = document.getElementById('msg-form');

msgForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage();
});

console.log(`User ID: ${userId}`);

const socket = new WebSocket(`/ws/chat/${userId}`);

socket.addEventListener('open', (event) => {
    console.log('Connected to WebSocket server');
});

socket.addEventListener('message', (event) => {
    const data = JSON.parse(event.data);
    if (data.type === 'chat') {
        const messagesList = document.getElementById('messages');
        const newMessage = document.createElement('li');
        newMessage.textContent = data.text;
        messagesList.appendChild(newMessage);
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
        const data = { type: 'chat', reciever_id: parseInt(recieverId), text: message };
        socket.send(JSON.stringify(data));
        msgInput.value = '';
        const messagesList = document.getElementById('messages');
        const newMessage = document.createElement('li');
        newMessage.textContent = "me: " + message;
        messagesList.appendChild(newMessage);

    }
}
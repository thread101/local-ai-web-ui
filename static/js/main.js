import { marked } from './marked@17.0.3/lib/marked.esm.js';

let sendButton = document.getElementById("send");
let messageBox = document.getElementById("input");

let BASE_URL = "http://localhost:11434";
// let MODEL = "raven";
let MODEL = "smollm2:135m";

messageBox.oninput = () => {
    let text = messageBox.value;
    if (text.trim().length === 0) {
        sendButton.style.display = "none";
    } else {
        sendButton.style.display = "block";
    }
}

messageBox.addEventListener('keydown', key => {
    if (key.code === "Enter") {
        if (messageBox.value.trim().length === 0) {
            messageBox.value = "";
            key.preventDefault();
        } else {
            if (!key.shiftKey) {
                key.preventDefault();
                sendButton.click();
            }
        }
    }
});

sendButton.onclick = () => {
    let message = messageBox.value.trim();
    sendMessage(message);
    sendButton.style.display = "none";
    messageBox.value = "";
    messageBox.placeholder = "Chat with raven...";
    messageBox.focus();

    let li = document.createElement("li");
    li.className = "message sent";
    let p = document.createElement("p");
    p.textContent = message;
    li.appendChild(p);
    document.getElementById("messages").appendChild(li);
}

function sendMessage(message) {
    fetch(BASE_URL + "/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            "model": MODEL,
            "messages": [
                {
                    "role": "user",
                    "content": message
                }
            ]
        })
    }).then(response => {
        if (response.ok) {
            const reader = response.body.getReader();
            let responseData = "";
            function read(tag) {
                reader.read().then(({ done, value }) => {
                    if (done)
                        return;

                    // Process the chunk (value is a Uint8Array)
                    const chunk = JSON.parse(new TextDecoder().decode(value)).message.content;
                    responseData += chunk;
                    tag.innerHTML = marked.parse(responseData);

                    // Read the next chunk
                    read(tag);
                });
            }
            let li = document.createElement("li");
            li.className = "message received";
            document.getElementById("messages").appendChild(li);
            read(li);
        } else {
            console.error("Error:", response.statusText);
        }
    }).catch(error => {
        console.error("Error:", error);
    });
}
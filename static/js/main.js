let closeHistory = document.getElementById("closeHistory");
let openHistory = document.getElementById("historyButton");
let history = document.getElementById("history");
let content = document.getElementById("content");
let sendButton = document.getElementById("sendButton");
let messageBox = document.getElementById("messageBox");
let body = document.getElementsByTagName("body")[0];
let messages = document.getElementById("messages");
history.style.display = "none";

let BASE_URL = "http://localhost:11434";
// let MODEL = "raven";
let MODEL = "smollm2:135m";

window.onload = function () {
    messageBox.focus();
    if (window.innerWidth > 1130) {
        openHistory.click();
    } else {
        body.style.height = window.innerHeight + "px";
    }
}

window.onresize = function () {
    if (window.innerWidth > 1130) {
        if (history.style.display === "none") {
            openHistory.click();
            body.style.height = "";
            body.style.flex = "1";
        }
    } else {
        if (history.style.display === "flex") {
            openHistory.click();
        }
        body.style.height = window.innerHeight + "px";
    }
}

closeHistory.onclick = function () {
    history.style.display = "none";
}

openHistory.onclick = function () {
    if (history.style.display === "flex" || history.style.display === "") {
        history.style.display = "none";
        content.className = "";
    } else {
        history.style.display = "flex";
        if (window.innerWidth < 1130) {
            history.focus();
            content.className = "blur";
        }
    }
}

history.onblur = function () {
    if (window.innerWidth < 1130) {
        openHistory.click();
    }
}

messageBox.oninput = () => {
    let text = messageBox.value;
    if (text.trim().length === 0) {
        sendButton.style.display = "none";
    } else {
        sendButton.style.display = "flex";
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
    if (message.length === 0) {
        messageBox.value = "";
        return;
    }
    scrollToBottom();
    generateResponse(message);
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

document.addEventListener('DOMContentLoaded', (event) => {
    hljs.highlightAll();
});

function scrollToBottom() {
    let chats = document.getElementById("chats");
    chats.scrollBy(0, chats.scrollHeight);
    chats.style.scrollBehavior = "smooth";
}

function generateResponse(message) {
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
                    tag.innerHTML = DOMPurify.sanitize(marked.parse(responseData));
                    scrollToBottom();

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
let closeHistory = document.getElementById("closeHistory");
let openHistory = document.getElementById("historyButton");
let history = document.getElementById("history");
let content = document.getElementById("content");
history.style.display = "none";

closeHistory.onclick = function () {
    history.style.display = "none";
}

openHistory.onclick = function () {
    if (history.style.display === "block" || history.style.display === "") {
        history.style.display = "none";
        content.className = "";
    } else {
        history.style.display = "block";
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
document.addEventListener('DOMContentLoaded', function() {
    // ========== UPLOAD FORM HANDLING ==========
    const uploadForm = document.getElementById('uploadForm');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const spinner = document.getElementById('spinner');
    const btnText = document.getElementById('btnText');
    const resultsDiv = document.getElementById('results');
    const errorDiv = document.getElementById('errorAlert');

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        // Show loading state
        analyzeBtn.disabled = true;
        spinner.classList.remove('d-none');
        btnText.textContent = ' Analyzing...';
        errorDiv.classList.add('d-none');
        resultsDiv.classList.add('d-none');

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            const data = await response.json();

            // Update UI with results using keys from your backend
            document.getElementById('scoreText').textContent = (data.match_score || 0) + '%';
            const scoreBar = document.getElementById('scoreBar');
            scoreBar.style.width = (data.match_score || 0) + '%';
            scoreBar.textContent = (data.match_score || 0) + '%';
            scoreBar.setAttribute('aria-valuenow', data.match_score || 0);

            document.getElementById('expText').textContent = (data.experience || '0') + ' years';

            const skillsList = document.getElementById('skillsList');
            skillsList.innerHTML = '';
            if (data.skills && data.skills.length > 0) {
                data.skills.forEach(skill => {
                    const badge = document.createElement('span');
                    badge.className = 'badge bg-primary bg-opacity-10 text-primary border border-primary rounded-pill px-3 py-2';
                    badge.textContent = skill;
                    skillsList.appendChild(badge);
                });
            } else {
                skillsList.innerHTML = '<p class="text-muted">No specific skills detected.</p>';
            }

            resultsDiv.classList.remove('d-none');
        } catch (error) {
            errorDiv.textContent = 'Analysis failed: ' + error.message;
            errorDiv.classList.remove('d-none');
        } finally {
            analyzeBtn.disabled = false;
            spinner.classList.add('d-none');
            btnText.textContent = 'Analyze Resume';
        }
    });

    // ========== CHAT FUNCTIONALITY ==========
    const chatButton = document.getElementById('chatButton');
    const chatPanel = document.getElementById('chatPanel');
    const closeChat = document.getElementById('closeChat');
    const sendChat = document.getElementById('sendChat');
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');

    chatButton.addEventListener('click', () => chatPanel.classList.toggle('hidden'));
    closeChat.addEventListener('click', () => chatPanel.classList.add('hidden'));

    sendChat.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

    async function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        appendMessage('user', message);
        chatInput.value = '';
        chatInput.disabled = true;

        const typingId = showTypingIndicator();

        try {
            const context = getAnalysisContext();
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: message, context: context })
            });

            const data = await response.json();
            removeTypingIndicator(typingId);

            if (data.error) {
                appendMessage('bot', 'Error: ' + data.error);
            } else {
                appendMessage('bot', data.reply);
            }
        } catch (error) {
            removeTypingIndicator(typingId);
            appendMessage('bot', 'Network error. Please try again.');
        } finally {
            chatInput.disabled = false;
            chatInput.focus();
        }
    }

    // function appendMessage(sender, text) {
    //     const messageDiv = document.createElement('div');
    //     messageDiv.className = `mb-2 d-flex ${sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`;
    //     const bubble = document.createElement('div');
    //     bubble.className = `p-2 rounded-3 ${sender === 'user' ? 'bg-primary text-white' : 'bg-light border'}`;
    //     bubble.style.maxWidth = '80%';
    //     bubble.textContent = text;
    //     messageDiv.appendChild(bubble);
    //     chatMessages.appendChild(messageDiv);
    //     chatMessages.scrollTop = chatMessages.scrollHeight;
    // }

    function appendMessage(sender, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-2 d-flex ${sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`;
    
    const bubble = document.createElement('div');
    bubble.className = `p-2 rounded-3 ${sender === 'user' ? 'bg-primary text-white' : 'bg-light border'}`;
    bubble.style.maxWidth = '80%';
    
    // Using innerHTML allows the AI to use line breaks and bolding
    // We replace newlines with <br> for better display
    bubble.innerHTML = text.replace(/\n/g, '<br>');

    messageDiv.appendChild(bubble);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const typingDiv = document.createElement('div');
        typingDiv.id = id;
        typingDiv.className = 'mb-2 d-flex justify-content-start';
        typingDiv.innerHTML = '<div class="bg-light border p-2 rounded-3"><em>Bot is typing...</em></div>';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return id;
    }

    function removeTypingIndicator(id) {
        const typing = document.getElementById(id);
        if (typing) typing.remove();
    }

    // function getAnalysisContext() {
    //     const score = document.getElementById('scoreText')?.textContent || '';
    //     const exp = document.getElementById('expText')?.textContent || '';
    //     const skills = Array.from(document.querySelectorAll('#skillsList .badge')).map(b => b.textContent).join(', ');
    //     return score || exp || skills ? `Match Score: ${score}, Experience: ${exp}, Skills: ${skills}` : 'No resume analyzed yet.';
    // }

    function getAnalysisContext() {
    const score = document.getElementById('scoreText')?.textContent || 'Unknown';
    const exp = document.getElementById('expText')?.textContent || 'Unknown';
    
    // Grab skills from the badges we created
    const skills = Array.from(document.querySelectorAll('#skillsList .badge'))
        .map(b => b.textContent)
        .join(', ');

    // Only return the core facts, not the whole HTML
    if (score !== 'Unknown' || exp !== 'Unknown' || skills !== '') {
        return `The candidate has a ${score} match for the job. 
                Experience: ${exp}. 
                Detected Skills: ${skills}.`;
    }
    return "No resume has been uploaded yet.";
}
});
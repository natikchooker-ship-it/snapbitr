// DOM Elements
const chatContainer = document.getElementById('chat-container');
const userInput = document.getElementById('user-input');
const imagePreviewArea = document.getElementById('image-preview-area');
const previewImg = document.getElementById('preview-img');
let currentImage = null;

// Mock Recipe Data
const MOCK_RECIPES = [
    {
        title: "Creamy Tomato Basil Pasta",
        image: "https://images.unsplash.com/photo-1626844131082-256783844137?auto=format&fit=crop&w=600&q=80",
        time: "20 min",
        calories: "450 kcal",
        servings: "2",
        ingredients: ["200g Pasta", "4 Tomatoes", "Fresh Basil", "2 cloves Garlic", "50ml Heavy Cream"],
        steps: ["Boil pasta.", "Sauté garlic and tomatoes.", "Add cream and simmer.", "Toss pasta and garnish."]
    },
    {
        title: "Avocado Toast with Egg",
        image: "https://images.unsplash.com/photo-1525351484163-7529414395d8?auto=format&fit=crop&w=600&q=80",
        time: "10 min",
        calories: "320 kcal",
        servings: "1",
        ingredients: ["1 Ripe Avocado", "2 Slices Bread", "1 Egg", "Chili Flakes", "Lemon Juice"],
        steps: ["Toast the bread.", "Mash avocado with lemon.", "Fry the egg.", "Assemble and season."]
    }
];

// Helper: Scroll to bottom
function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Helper: Add User Message
function addUserMessage(text, imageSrc = null) {
    const div = document.createElement('div');
    div.className = "flex gap-3 justify-end animate-slide-up";

    let contentHtml = '';
    if (imageSrc) {
        contentHtml += `<img src="${imageSrc}" class="w-48 h-48 object-cover rounded-2xl mb-2 border border-slate-200">`;
    }
    if (text) {
        contentHtml += `<p>${text}</p>`;
    }

    div.innerHTML = `
        <div class="bg-teal-100 text-teal-900 p-3 rounded-2xl rounded-tr-none shadow-sm max-w-[85%]">
            ${contentHtml}
        </div>
        <div class="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-slate-500">
            <i data-lucide="user" class="w-5 h-5"></i>
        </div>
    `;

    chatContainer.appendChild(div);
    lucide.createIcons();
    scrollToBottom();
}

// Helper: Add AI Message (Text)
function addAIMessage(text) {
    const div = document.createElement('div');
    div.className = "flex gap-3 animate-fade-in";
    div.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-teal-600 flex-shrink-0 flex items-center justify-center text-white">
            <i data-lucide="bot" class="w-5 h-5"></i>
        </div>
        <div class="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[85%] border border-slate-100">
            <p>${text}</p>
        </div>
    `;
    chatContainer.appendChild(div);
    lucide.createIcons();
    scrollToBottom();
}

// Helper: Add Typing Indicator
function showTyping() {
    const div = document.createElement('div');
    div.id = 'typing-indicator';
    div.className = "flex gap-3 animate-fade-in";
    div.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-teal-600 flex-shrink-0 flex items-center justify-center text-white">
            <i data-lucide="bot" class="w-5 h-5"></i>
        </div>
        <div class="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 flex gap-1 items-center h-10">
            <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
            <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></span>
            <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0.4s"></span>
        </div>
    `;
    chatContainer.appendChild(div);
    scrollToBottom();
    return div;
}

// Helper: Add Recipe Card
function addRecipeCard(recipe) {
    const template = document.getElementById('recipe-msg-template');
    const clone = template.content.cloneNode(true);

    clone.querySelector('.recipe-title').textContent = recipe.title;
    clone.querySelector('.recipe-img').src = recipe.image;
    clone.querySelector('.time-val').textContent = recipe.time;
    clone.querySelector('.cal-val').textContent = recipe.calories;
    clone.querySelector('.servings-val', recipe.servings); // Typo fix in template usage if needed, but element class is serv-val
    clone.querySelector('.serv-val').textContent = recipe.servings;

    const list = clone.querySelector('.ingredients-list');
    recipe.ingredients.forEach(ing => {
        const li = document.createElement('li');
        li.textContent = ing;
        list.appendChild(li);
    });

    chatContainer.appendChild(clone);
    lucide.createIcons();
    scrollToBottom();
}

// Handlers
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            currentImage = e.target.result;
            previewImg.src = currentImage;
            imagePreviewArea.classList.remove('hidden');
            userInput.focus();
        };
        reader.readAsDataURL(file);
    }
}

function clearImage() {
    currentImage = null;
    imagePreviewArea.classList.add('hidden');
    document.getElementById('file-upload').value = '';
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text && !currentImage) return;

    // 1. Show User Input
    addUserMessage(text, currentImage);

    // Clear Input
    userInput.value = '';
    const hadImage = !!currentImage;
    clearImage();

    // 2. Show Typing
    const typingParams = showTyping();

    // 3. Simulate AI Delay & Response
    setTimeout(() => {
        typingParams.remove();

        if (hadImage) {
            // Context-Aware Response
            addAIMessage("Wow, that looks delicious! 🍅 Based on these ingredients, I have a perfect suggestion for you. It's quick and uses everything I see.");

            setTimeout(() => {
                // Pick random mock recipe
                const recipe = MOCK_RECIPES[Math.floor(Math.random() * MOCK_RECIPES.length)];
                addRecipeCard(recipe);
            }, 1000);

        } else if (text.toLowerCase().includes('hello') || text.toLowerCase().includes('hi')) {
            addAIMessage("Hi there! Ready to cook something tasty? Send me a photo of your fridge or ingredients! 📸");
        } else {
            addAIMessage("That sounds interesting! Could you show me a photo of the ingredients you have? It helps me verify freshness and amounts! 🥕");
        }
    }, 1500);
}

// Verify Lucide on load
window.addEventListener('load', () => {
    lucide.createIcons();
});

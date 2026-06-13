// 全局变量
let originalText = '';
let currentIndex = 0;
let startTime = null;
let totalCorrect = 0;
let totalTyped = 0;
let currentBackgroundImage = null;
let isFullscreen = false;
let currentLineIndex = 0; // 当前活跃的输入行索引
let currentTemplate = 'english-words'; // 当前选中的模板

// 所有DOM元素将在DOMContentLoaded中初始化
let fileInput, fullscreenBtn, fullscreenBtnFs, fontSize, fontSizeValue;
let backgroundTheme, customBgGroup, customBgColor, customBgImageGroup, bgImageInput;
let zebraContainer, accuracyDisplay, wpmDisplay, progressDisplay;
let accuracyDisplayFs, wpmDisplayFs, progressDisplayFs, fileInputGroup, fullscreenToolbar;
let templateButtons, templateButtonsFs;

// 缓存每行的原始内容
let originalLines = [];

// 指法练习关卡数据
const fingerExerciseLevels = [
    { name: "第1关：基础键位", key: "home-row" },
    { name: "第2关：左手延伸", key: "left-extension" },
    { name: "第3关：右手延伸", key: "right-extension" },
    { name: "第4关：数字键位", key: "numbers" },
    { name: "第5关：混合练习", key: "mixed" },
    { name: "第6关：速度挑战", key: "speed" },
    { name: "第7关：大师级", key: "master" },
    { name: "第8关：终极挑战", key: "ultimate" }
];

// 当前指法练习关卡
let currentFingerLevel = 0;

// 更新所有范本按钮的激活状态
function updateTemplateButtonsActive(activeTemplate) {
    currentTemplate = activeTemplate;
    // 非全屏模式按钮
    templateButtons.forEach(btn => {
        if (btn.dataset.template === activeTemplate) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // 全屏模式按钮
    if (templateButtonsFs) {
        templateButtonsFs.forEach(btn => {
            if (btn.dataset.template === activeTemplate) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
}

// 加载指定范本
function loadTemplate(templateType) {
    // 如果是游戏模式，直接跳转到游戏页面
    if (templateType === 'game-mode') {
        window.location.href = 'game_mode.html';
        return;
    }
    
    // 如果是对战模式，直接跳转到对战页面
    if (templateType === 'battle-mode') {
        window.location.href = 'battle_mode.html';
        return;
    }
    
    // 如果是诗词游戏模式，直接跳转到诗词游戏页面
    if (templateType === 'poetry-game') {
        window.location.href = 'poetry_game.html';
        return;
    }
    
    switch(templateType) {
        case 'english-words':
            originalText = getDefaultEnglishWords();
            fileInputGroup.style.display = 'none';
            break;
        case 'chinese-poems':
            originalText = getChinesePoems();
            fileInputGroup.style.display = 'none';
            break;
        case 'english-sentences':
            originalText = getEnglishSentences();
            fileInputGroup.style.display = 'none';
            break;
        case 'finger-exercise':
            originalText = getFingerExerciseContent();
            fileInputGroup.style.display = 'none';
            // 重置指法练习关卡
            currentFingerLevel = 0;
            break;
        case 'custom':
            originalText = '';
            fileInputGroup.style.display = 'flex';
            resetPractice();
            return;
    }
    createZebraLayout();
    resetPractice();
}

// 处理文件选择
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        originalText = e.target.result;
        createZebraLayout();
        resetPractice();
    };
    reader.readAsText(file, 'UTF-8');
}

// 计算在给定字体大小下每行能显示的字符数
function calculateCharsPerLine(fontSize) {
    // 获取容器宽度 - 使用多种方法确保获取到正确的宽度
    let containerWidth = 0;
    
    if (zebraContainer && zebraContainer.clientWidth > 0) {
        containerWidth = zebraContainer.clientWidth - 30; // 减去内边距
    } else {
        // 如果容器宽度不可用，尝试从父容器获取
        const practiceArea = document.querySelector('.practice-area');
        if (practiceArea && practiceArea.clientWidth > 0) {
            containerWidth = practiceArea.clientWidth - 30;
        } else {
            // 最后使用窗口宽度作为后备
            containerWidth = window.innerWidth - 60; // 减去左右边距
        }
    }
    
    // 确保容器宽度至少为200px
    containerWidth = Math.max(200, containerWidth);
    
    // 估算每个字符的宽度（Courier New字体，大约为字体大小的0.6倍）
    const charWidth = fontSize * 0.6;
    const charsPerLine = Math.max(1, Math.floor(containerWidth / charWidth));
    return charsPerLine;
}

// 将长文本按字符数分割成多行，但确保在单词边界处换行
function splitTextIntoLines(text, charsPerLine) {
    if (charsPerLine <= 0 || text.length === 0) {
        return text.length > 0 ? [text] : [];
    }
    
    const lines = [];
    let currentLine = '';
    
    // 按空格分割单词
    const words = text.split(' ');
    
    for (let i = 0; i < words.length; i++) {
        const word = words[i];
        if (word === '') {
            // 处理连续空格的情况
            continue;
        }
        
        // 检查当前行加上这个单词是否会超出限制
        const testLine = currentLine === '' ? word : currentLine + ' ' + word;
        
        if (testLine.length <= charsPerLine) {
            // 可以添加到当前行
            currentLine = testLine;
        } else {
            // 当前行已满，保存当前行
            if (currentLine !== '') {
                lines.push(currentLine);
                currentLine = word;
            } else {
                // 单个单词就超过一行长度，强制分割
                if (word.length <= charsPerLine) {
                    lines.push(word);
                    currentLine = '';
                } else {
                    // 超长单词需要分割（但尽量保持完整）
                    const wordParts = [];
                    let startIndex = 0;
                    while (startIndex < word.length) {
                        const endIndex = Math.min(startIndex + charsPerLine, word.length);
                        wordParts.push(word.substring(startIndex, endIndex));
                        startIndex = endIndex;
                    }
                    lines.push(...wordParts);
                    currentLine = '';
                }
            }
        }
    }
    
    // 添加最后一行
    if (currentLine !== '') {
        lines.push(currentLine);
    }
    
    return lines;
}

// 创建斑马纹布局
function createZebraLayout() {
    // 清空容器
    zebraContainer.innerHTML = '';
    originalLines = [];
    
    if (!originalText || originalText.trim() === '') {
        // 创建默认的单行布局
        const row = document.createElement('div');
        row.className = 'zebra-row';
        row.innerHTML = `
            <div class="template-line">请选择一个文本文件开始练习...</div>
            <div class="input-line">
                <textarea placeholder="在此输入..."></textarea>
            </div>
        `;
        zebraContainer.appendChild(row);
        originalLines = ['请选择一个文本文件开始练习...'];
        
        // 添加事件监听器
        const textarea = row.querySelector('textarea');
        if (textarea) {
            textarea.addEventListener('input', handleLineInput);
            textarea.addEventListener('keydown', handleTextareaKeydown);
            textarea.addEventListener('focus', startTimerForLine);
        }
        return;
    }
    
    // 按原始换行符分割段落
    const paragraphs = originalText.split('\n');
    
    // 获取当前字体大小，添加安全检查
    const currentFontSize = fontSize && fontSize.value ? parseInt(fontSize.value) || 60 : 60;
    const charsPerLine = calculateCharsPerLine(currentFontSize);
    
    // 处理每个段落
    for (let i = 0; i < paragraphs.length; i++) {
        const paragraph = paragraphs[i];
        
        if (paragraph.trim() === '') {
            // 空段落 - 完全忽略，不创建任何行
            continue;
        } else {
            // 非空段落 - 按单词边界分割
            const splitLines = splitTextIntoLines(paragraph, charsPerLine);
            
            for (let j = 0; j < splitLines.length; j++) {
                const lineContent = splitLines[j];
                // 再次检查分割后的行是否为空（理论上不应该，但安全起见）
                if (lineContent.trim() === '') {
                    continue;
                }
                
                // 创建完整的范本+输入行
                const row = document.createElement('div');
                row.className = 'zebra-row';
                // 使用originalLines.length作为索引，确保一致性
                const currentIndex = originalLines.length;
                row.innerHTML = `
                    <div class="template-line" data-line="${currentIndex}">${lineContent}</div>
                    <div class="input-line">
                        <textarea data-line="${currentIndex}" placeholder="在此输入..."></textarea>
                    </div>
                `;
                zebraContainer.appendChild(row);
                originalLines.push(lineContent);
                
                // 添加事件监听器
                const textarea = row.querySelector('textarea');
                if (textarea) {
                    textarea.addEventListener('input', handleLineInput);
                    textarea.addEventListener('keydown', handleTextareaKeydown);
                    textarea.addEventListener('focus', startTimerForLine);
                }
            }
        }
    }
    
    // 确保至少有一行
    if (originalLines.length === 0) {
        const row = document.createElement('div');
        row.className = 'zebra-row';
        row.innerHTML = `
            <div class="template-line">请选择一个文本文件开始练习...</div>
            <div class="input-line">
                <textarea placeholder="在此输入..."></textarea>
            </div>
        `;
        zebraContainer.appendChild(row);
        originalLines = ['请选择一个文本文件开始练习...'];
        
        const textarea = row.querySelector('textarea');
        if (textarea) {
            textarea.addEventListener('input', handleLineInput);
            textarea.addEventListener('keydown', handleTextareaKeydown);
            textarea.addEventListener('focus', startTimerForLine);
        }
    }
    
    // 初始化第一个输入框（如果有）
    const firstTextarea = zebraContainer.querySelector('textarea');
    if (firstTextarea) {
        firstTextarea.focus();
    }
}

// 处理单行输入
function handleLineInput(event) {
    const textarea = event.target;
    const lineIndex = parseInt(textarea.dataset.line);
    const inputText = textarea.value;
    const templateLine = zebraContainer.querySelector(`.template-line[data-line="${lineIndex}"]`);
    
    if (!templateLine || lineIndex >= originalLines.length) return;
    
    const originalLine = originalLines[lineIndex] || '';
    
    // 只处理有实际内容的行
    if (originalLine.trim() === '') {
        return; // 忽略空行或只包含空格的行
    }
    
    // 重置该行的字符样式
    templateLine.innerHTML = '';
    for (let i = 0; i < originalLine.length; i++) {
        const span = document.createElement('span');
        span.textContent = originalLine[i];
        span.className = 'text-char';
        templateLine.appendChild(span);
    }
    
    // 应用颜色反馈
    let correctCount = 0;
    const chars = templateLine.querySelectorAll('.text-char');
    for (let i = 0; i < inputText.length; i++) {
        if (i < chars.length) {
            if (inputText[i] === originalLine[i]) {
                chars[i].className = 'text-char correct';
                correctCount++;
            } else {
                chars[i].className = 'text-char incorrect';
            }
        }
    }
    
    // 高亮当前字符
    if (inputText.length < chars.length) {
        chars[inputText.length].className = 'text-char current';
    }
    
    updateOverallStats();
    
    // 检查指法练习是否完成
    if (currentTemplate === 'finger-exercise') {
        checkFingerExerciseCompletion();
    }
}

// 处理回车键 - 跳转到下一行
function handleTextareaKeydown(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        const textarea = event.target;
        const allTextareas = zebraContainer.querySelectorAll('textarea');
        const currentIndex = Array.from(allTextareas).indexOf(textarea);
        
        if (currentIndex < allTextareas.length - 1) {
            allTextareas[currentIndex + 1].focus();
        }
    }
}

// 检查指法练习是否完成并解锁下一关
function checkFingerExerciseCompletion() {
    const textareas = zebraContainer.querySelectorAll('textarea');
    let completed = true;
    
    // 检查所有行是否都完成
    for (let i = 0; i < textareas.length; i++) {
        const textarea = textareas[i];
        const lineIndex = parseInt(textarea.dataset.line);
        const originalLine = originalLines[lineIndex] || '';
        if (textarea.value.length < originalLine.length) {
            completed = false;
            break;
        }
    }
    
    if (completed && currentFingerLevel < fingerExerciseLevels.length - 1) {
        // 显示通关提示
        showLevelCompleteNotification();
    }
}

// 显示关卡完成通知
function showLevelCompleteNotification() {
    const notification = document.createElement('div');
    notification.className = 'level-complete-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <h3>🎉 恭喜通关！</h3>
            <p>你已经完成了 ${fingerExerciseLevels[currentFingerLevel].name}</p>
            <button id="nextLevelBtn">进入下一关</button>
            <button id="stayCurrentBtn">继续练习本关</button>
        </div>
    `;
    document.body.appendChild(notification);
    
    // 添加按钮事件
    document.getElementById('nextLevelBtn').addEventListener('click', () => {
        currentFingerLevel++;
        originalText = getFingerExerciseContent();
        createZebraLayout();
        resetPractice();
        document.body.removeChild(notification);
    });
    
    document.getElementById('stayCurrentBtn').addEventListener('click', () => {
        document.body.removeChild(notification);
    });
}

// 为当前行开始计时
function startTimerForLine() {
    if (!startTime) {
        startTime = new Date();
    }
}

// 更新整体统计信息
function updateOverallStats() {
    let totalTyped = 0;
    let totalCorrect = 0;
    let totalCharacters = 0;
    
    const textareas = zebraContainer.querySelectorAll('textarea');
    
    textareas.forEach((textarea, index) => {
        // 找到对应的原始行索引
        const lineIndex = parseInt(textarea.dataset.line);
        if (isNaN(lineIndex) || lineIndex >= originalLines.length) return;
        
        const originalLine = originalLines[lineIndex] || '';
        // 只统计有实际内容的行
        if (originalLine.trim() === '') return;
        
        const inputText = textarea.value;
        totalTyped += inputText.length;
        totalCharacters += originalLine.length;
        
        // 计算正确字符数
        for (let i = 0; i < inputText.length && i < originalLine.length; i++) {
            if (inputText[i] === originalLine[i]) {
                totalCorrect++;
            }
        }
    });
    
    // 更新全局变量
    window.totalTyped = totalTyped;
    window.totalCorrect = totalCorrect;
    
    // 准确率
    const accuracy = totalTyped > 0 ? Math.round((totalCorrect / totalTyped) * 100) : 0;
    accuracyDisplay.textContent = `准确率: ${accuracy}%`;
    
    // 打字速度 (WPM - Words Per Minute)
    let wpm = 0;
    if (startTime) {
        const currentTime = new Date();
        const timeElapsed = (currentTime - startTime) / 60000; // 转换为分钟
        if (timeElapsed > 0) {
            wpm = Math.round((totalTyped / 5) / timeElapsed); // 标准：5个字符算一个单词
        }
    }
    wpmDisplay.textContent = `速度: ${wpm} WPM`;
    
    // 进度
    const progress = totalCharacters > 0 ? Math.round((totalTyped / totalCharacters) * 100) : 0;
    progressDisplay.textContent = `进度: ${progress}%`;
    
    // 同步到全屏工具栏
    syncStatsToFullscreen();
    
    // 检查是否完成
    if (totalTyped >= totalCharacters && totalCharacters > 0) {
        completePractice();
    }
}

// 更新字体大小 - 同步更新范本和输入的字体大小，并重新布局
function updateFontSize() {
    if (!fontSize) return;
    const size = fontSize.value;
    if (fontSizeValue) {
        fontSizeValue.textContent = size + 'px';
    }
    
    // 更新所有范本行
    const templateLines = document.querySelectorAll('.template-line');
    templateLines.forEach(line => {
        line.style.fontSize = size + 'px';
    });
    
    // 更新所有输入框
    const inputTextareas = document.querySelectorAll('.input-line textarea');
    inputTextareas.forEach(textarea => {
        textarea.style.fontSize = size + 'px';
    });
    
    // 重新创建布局以适应新的字体大小
    setTimeout(() => {
        createZebraLayout();
        // 恢复已输入的内容
        restoreInputValues();
    }, 100);
}

// 恢复已输入的内容
function restoreInputValues() {
    // 保存当前输入值
    const currentTextareas = document.querySelectorAll('.input-line textarea');
    const savedValues = [];
    for (let i = 0; i < currentTextareas.length; i++) {
        savedValues.push(currentTextareas[i].value);
    }
    
    // 获取新的文本区域
    const newTextareas = zebraContainer.querySelectorAll('textarea');
    
    // 恢复输入值
    for (let i = 0; i < newTextareas.length && i < savedValues.length; i++) {
        newTextareas[i].value = savedValues[i];
        // 触发输入事件以更新颜色
        const event = new Event('input', { bubbles: true });
        newTextareas[i].dispatchEvent(event);
    }
}

// 更新背景主题
function updateBackgroundTheme() {
    if (!backgroundTheme) return;
    const theme = backgroundTheme.value;
    document.body.className = '';
    
    if (theme === 'custom') {
        if (customBgGroup) customBgGroup.style.display = 'flex';
        if (customBgImageGroup) customBgImageGroup.style.display = 'none';
        if (customBgColor) {
            document.body.style.backgroundColor = customBgColor.value;
        }
        document.body.style.backgroundImage = 'none';
    } else if (theme === 'custom-bg') {
        customBgGroup.style.display = 'none';
        customBgImageGroup.style.display = 'flex';
        if (currentBackgroundImage) {
            document.body.style.backgroundImage = `url(${currentBackgroundImage})`;
        } else {
            document.body.style.backgroundImage = 'none';
        }
    } else {
        customBgGroup.style.display = 'none';
        customBgImageGroup.style.display = 'none';
        document.body.classList.add(theme);
        document.body.style.backgroundImage = 'none';
    }
}

// 更新自定义背景
function updateCustomBackground() {
    if (!backgroundTheme || !customBgColor) return;
    if (backgroundTheme.value === 'custom') {
        document.body.style.backgroundColor = customBgColor.value;
    }
}

// 处理背景图片上传
function handleBackgroundImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        currentBackgroundImage = e.target.result;
        if (backgroundTheme.value === 'custom-bg') {
            document.body.style.backgroundImage = `url(${currentBackgroundImage})`;
        }
    };
    reader.readAsDataURL(file);
}

// 切换全屏模式
function toggleFullscreen() {
    const container = document.querySelector('.container');
    
    if (!isFullscreen) {
        if (container.requestFullscreen) {
            container.requestFullscreen();
        } else if (container.mozRequestFullScreen) {
            container.mozRequestFullScreen();
        } else if (container.webkitRequestFullscreen) {
            container.webkitRequestFullscreen();
        } else if (container.msRequestFullscreen) {
            container.msRequestFullscreen();
        }
        isFullscreen = true;
        // 显示全屏工具栏，隐藏原有状态栏和菜单
        if (fullscreenToolbar) {
            fullscreenToolbar.style.display = 'flex';
        }
        document.body.classList.add('fullscreen');
        updateFullscreenButtonText();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        isFullscreen = false;
        // 隐藏全屏工具栏，显示原有状态栏和菜单
        if (fullscreenToolbar) {
            fullscreenToolbar.style.display = 'none';
        }
        document.body.classList.remove('fullscreen');
        updateFullscreenButtonText();
    }
}

// 更新全屏按钮文字
function updateFullscreenButtonText() {
    if (fullscreenBtn) {
        fullscreenBtn.textContent = isFullscreen ? '退出全屏' : '进入全屏';
    }
    if (fullscreenBtnFs) {
        fullscreenBtnFs.textContent = isFullscreen ? '退出全屏' : '进入全屏';
    }
}

// 同步统计信息到全屏工具栏
function syncStatsToFullscreen() {
    if (isFullscreen && accuracyDisplayFs && wpmDisplayFs && progressDisplayFs) {
        accuracyDisplayFs.textContent = accuracyDisplay.textContent;
        wpmDisplayFs.textContent = wpmDisplay.textContent;
        progressDisplayFs.textContent = progressDisplay.textContent;
    }
}

// 重置练习
function resetPractice() {
    const textareas = zebraContainer.querySelectorAll('textarea');
    textareas.forEach(textarea => {
        textarea.value = '';
    });
    
    // 重置所有字符样式
    const chars = zebraContainer.querySelectorAll('.text-char');
    chars.forEach(char => {
        char.className = 'text-char';
    });
    
    // 重置第一个字符为当前
    if (chars.length > 0) {
        chars[0].className = 'text-char current';
    }
    
    currentIndex = 0;
    startTime = null;
    totalCorrect = 0;
    totalTyped = 0;
    updateOverallStats();
    
    // 聚焦到第一个输入框
    if (textareas.length > 0) {
        textareas[0].focus();
    }
}

// 完成练习
function completePractice() {
    const finalAccuracy = Math.round((totalCorrect / totalTyped) * 100);
    const finalWpm = parseInt(wpmDisplay.textContent.split(':')[1]);
    
    alert(`练习完成！\n准确率: ${finalAccuracy}%\n速度: ${finalWpm} WPM`);
}

// 默认的1-4年级广州教科版英语单词范本
function getDefaultEnglishWords() {
    return `English Vocabulary Practice - Grades 1-4 Guangzhou Edition

Apple Banana Cat Dog Elephant Fish Girl House Ice Juice King Lion Monkey Nest Orange Panda Queen Rabbit Sun Tiger Umbrella Violin Water Xylophone Yellow Zebra

Hello Goodbye Morning Afternoon Evening Night Today Tomorrow Yesterday Monday Tuesday Wednesday Thursday Friday Saturday Sunday

Red Blue Green Yellow Orange Purple Pink Brown Black White Gray Gold Silver

One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty

First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth

Big Small Tall Short Long Wide Narrow Fast Slow Hot Cold Warm Cool

Happy Sad Angry Excited Bored Tired Hungry Thirsty Full Clean Dirty

Mother Father Brother Sister Grandpa Grandma Baby Child Student Teacher Friend Family

School Home Room Kitchen Bathroom Bedroom Living Room Garden Park Street City Country

Book Pen Pencil Eraser Ruler Bag Chair Table Desk Door Window Wall Floor Ceiling

Car Bus Train Plane Boat Ship Bicycle Motorcycle Truck Tractor

Dog Cat Bird Fish Rabbit Monkey Tiger Lion Elephant Bear Panda Koala

Apple Orange Banana Grape Watermelon Strawberry Peach Pear Lemon Cherry

Rice Noodles Bread Cake Cookie Ice Cream Milk Juice Water Coffee Tea

Run Walk Jump Swim Fly Climb Dance Sing Read Write Draw Paint Play

Yes No Maybe Please Thank You Sorry Excuse Me Hello Goodbye

Spring Summer Autumn Winter Rain Snow Wind Cloud Sun Moon Star Sky

Hand Foot Arm Leg Head Eye Ear Nose Mouth Tooth Hair Face Body

Clothes Shirt Dress Pants Skirt Shoes Hat Gloves Scarf Coat Jacket

Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December

This text contains common English words from Grades 1-4 of the Guangzhou Educational Science Edition curriculum. The words have been shuffled and capitalized for typing practice. Regular practice with these vocabulary words will help improve your English typing skills and vocabulary retention.

Happy typing practice!`;
}

// 1-4年级古诗范本
function getChinesePoems() {
    return `一年级古诗

静夜思
李白
床前明月光，
疑是地上霜。
举头望明月，
低头思故乡。

春晓
孟浩然
春眠不觉晓，
处处闻啼鸟。
夜来风雨声，
花落知多少。

二年级古诗

登鹳雀楼
王之涣
白日依山尽，
黄河入海流。
欲穷千里目，
更上一层楼。

望庐山瀑布
李白
日照香炉生紫烟，
遥看瀑布挂前川。
飞流直下三千尺，
疑是银河落九天。

三年级古诗

山行
杜牧
远上寒山石径斜，
白云生处有人家。
停车坐爱枫林晚，
霜叶红于二月花。

赠刘景文
苏轼
荷尽已无擎雨盖，
菊残犹有傲霜枝。
一年好景君须记，
正是橙黄橘绿时。

夜书所见
叶绍翁
萧萧梧叶送寒声，
江上秋风动客情。
知有儿童挑促织，
夜深篱落一灯明。

四年级古诗

题西林壁
苏轼
横看成岭侧成峰，
远近高低各不同。
不识庐山真面目，
只缘身在此山中。

游山西村
陆游
莫笑农家腊酒浑，
丰年留客足鸡豚。
山重水复疑无路，
柳暗花明又一村。

黄鹤楼送孟浩然之广陵
李白
故人西辞黄鹤楼，
烟花三月下扬州。
孤帆远影碧空尽，
唯见长江天际流。

送元二使安西
王维
渭城朝雨浥轻尘，
客舍青青柳色新。
劝君更尽一杯酒，
西出阳关无故人。

九月九日忆山东兄弟
王维
独在异乡为异客，
每逢佳节倍思亲。
遥知兄弟登高处，
遍插茱萸少一人。

古诗练习说明：
这些古诗选自小学语文1-4年级教材，包含了唐宋时期著名诗人的经典作品。
练习时请注意标点符号和换行格式，这有助于提高中文打字的准确性和节奏感。
古诗是中国传统文化的瑰宝，通过打字练习不仅能提高输入速度，还能加深对古典文学的理解。

祝你练习愉快！`;
}

// 1-4年级英文常用短句范本
function getEnglishSentences() {
    return `English Common Sentences - Grades 1-4

Greetings And Introductions
Hello! How Are You Today?
My Name Is [Name]. Nice To Meet You!
Good Morning, Teacher!
Good Afternoon, Everyone!
Good Evening, Mom And Dad!
Goodbye! See You Tomorrow!
How Are You? I Am Fine, Thank You.
What's Your Name? My Name Is Amy.
Where Are You From? I Am From Guangzhou.

Classroom Expressions
May I Come In?
Yes, Please Come In.
Can I Go To The Bathroom?
Sure, Go Ahead.
I Don't Understand. Can You Help Me?
Of Course! Let Me Explain Again.
Please Open Your Books.
Close Your Books Now.
Stand Up, Please.
Sit Down, Everyone.
Be Quiet, Please.
Listen Carefully.
Raise Your Hand If You Know The Answer.
Well Done! Good Job!

Daily Activities
I Get Up At Seven O'clock.
I Brush My Teeth Every Morning.
I Eat Breakfast At Home.
I Go To School By Bus.
I Have Lunch At School.
I Play With My Friends After School.
I Do My Homework In The Evening.
I Go To Bed At Nine O'clock.
What Time Is It? It's Three O'clock.
Today Is Monday.
Tomorrow Is Tuesday.
Yesterday Was Sunday.

Family And Friends
This Is My Mother. Her Name Is Linda.
This Is My Father. His Name Is John.
I Have A Brother And A Sister.
My Brother Is Eight Years Old.
My Sister Is Six Years Old.
We Live In A Big House.
I Love My Family Very Much.
My Best Friend Is Tom.
We Play Together Every Day.
Do You Have Any Brothers Or Sisters?

School Subjects
I Like English Very Much.
Math Is Interesting But Difficult.
Science Is Fun And Exciting.
Music Class Is On Wednesday.
Art Class Is On Friday.
Physical Education Is On Monday.
I Study Chinese Every Day.
My Favorite Subject Is English.
What's Your Favorite Subject?
I Have Five Classes Today.

Colors And Numbers
What Color Is This? It's Red.
My Favorite Color Is Blue.
I Have Three Apples.
There Are Ten Students In Our Class.
How Many Books Do You Have? I Have Five.
The Sky Is Blue And The Grass Is Green.
My Bag Is Black And White.
I Can Count From One To Twenty.
One Plus Two Equals Three.
Ten Minus Four Equals Six.

Weather And Seasons
It's Sunny Today.
It's Raining Outside.
The Weather Is Very Hot.
Put On Your Coat. It's Cold.
Spring Is Warm And Beautiful.
Summer Is Hot And Long.
Autumn Is Cool And Colorful.
Winter Is Cold And Snowy.
I Like Summer Because I Can Swim.
What's The Weather Like Today?

Food And Drinks
I Like Apples And Bananas.
My Favorite Food Is Pizza.
I Drink Milk Every Morning.
Would You Like Some Water?
Yes, Please. Thank You.
No, Thank You. I'm Not Thirsty.
I'm Hungry. Let's Eat Lunch.
I'm Full. I Don't Want More.
What Do You Want For Dinner?
I Want Rice And Chicken.

Feelings And Emotions
I Am Happy Today.
She Is Sad Because She Lost Her Toy.
He Is Angry With His Brother.
We Are Excited About The Party.
They Are Tired After Playing.
Are You Okay? Yes, I'm Fine.
Don't Be Afraid. It's Just A Dog.
I'm Sorry For Being Late.
That's Okay. No Problem.
Thank You For Helping Me.

Shopping And Money
How Much Is This Book? It's Ten Yuan.
I Want To Buy A New Pencil.
Do You Have Any Red Pens?
Yes, We Have Many Colors.
I'll Take This One, Please.
Here Is The Money.
Keep The Change, Please.
This Shirt Is Too Expensive.
That Hat Is Very Cheap.
Can I Try This On?

Animals And Nature
I Have A Cat Named Mimi.
Dogs Are Loyal And Friendly.
Birds Can Fly In The Sky.
Fish Swim In The Water.
Elephants Are Very Big Animals.
Monkeys Like To Climb Trees.
The Sun Rises In The East.
The Moon Shines At Night.
Flowers Bloom In Spring.
Trees Give Us Fresh Air.

Time And Dates
What Day Is It Today? It's Friday.
My Birthday Is In July.
Christmas Is On December 25Th.
New Year's Day Is January 1St.
School Starts At Eight O'clock.
Lunch Time Is At Twelve.
After School, I Play Football.
Weekends Are Saturday And Sunday.
February Has Twenty-Eight Days.
A Year Has Twelve Months.

Practice Tips:
These sentences cover common daily expressions that students in Grades 1-4 should master.
Focus on proper capitalization and punctuation while typing.
Pay attention to spacing between words and after punctuation marks.
Regular practice with these sentences will improve your English communication skills.

Happy Typing Practice!`;
}

// 键盘指法练习内容
function getFingerExerciseContent() {
    const levels = [
        `# 第1关：基础键位 (Home Row)

asdf jkl;
fdsa ;lkj
asdf jkl; asdf jkl;
fdsa ;lkj fdsa ;lkj

小贴士：这是打字的基础！左手小指、无名指、中指、食指分别放在A、S、D、F键上，右手食指、中指、无名指、小指分别放在J、K、L、;键上。大拇指放在空格键上。`,
        
        `# 第2关：左手延伸 (Left Hand Extension)

qwer asdf zxcv
rewq fdsa vcxz
qwer asdf zxcv qwer asdf zxcv
rewq fdsa vcxz rewq fdsa vcxz

小贴士：左手小指负责Q键，无名指负责W键，中指负责E键，食指负责R键。左手食指还负责V、B、G、T键。`,
        
        `# 第3关：右手延伸 (Right Hand Extension)

jkl; uiop nm,.
;lkj poiuy .,mn
jkl; uiop nm,. jkl; uiop nm,.
;lkj poiuy .,mn ;lkj poiuy .,mn

小贴士：右手小指负责P、[、]、\\键，无名指负责O、L键，中指负责I、K键，食指负责U、Y、H、J、N、M键。`,
        
        `# 第4关：数字键位 (Number Keys)

1234 5678 90-=
4321 8765 =-09
1234 5678 90-= 1234 5678 90-=
4321 8765 =-09 4321 8765 =-09

小贴士：数字键通常用对应的手指按下。1-5用左手，6-0用右手。注意保持手指在基准键位上。`,
        
        `# 第5关：混合练习 (Mixed Practice)

qwerty asdfgh zxcvbn
ytrewq hgfdsa nbvcxz
uiop[] jkl;' nm,./
][poiuy ';lkj /. ,mn

小贴士：现在开始混合练习！注意手指的分工，不要看键盘，相信你的肌肉记忆！`,
        
        `# 第6关：速度挑战 (Speed Challenge)

the quick brown fox jumps over the lazy dog
pack my box with five dozen liquor jugs
how vexingly quick daft zebras jump
sphinx of black quartz, judge my vow

小贴士：这些句子包含了所有的英文字母！练习时注重准确性，速度会自然提升。`,
        
        `# 第7关：大师级 (Master Level)

Programming requires practice and patience
JavaScript is a powerful programming language
Type fast but accurately, speed comes with time
Master your keyboard, master your productivity

小贴士：恭喜你达到大师级别！现在你可以流畅地输入编程相关的专业词汇了。`,
        
        `# 第8关：终极挑战 (Ultimate Challenge)

The five boxing wizards jump quickly while typing code efficiently
Pack my red box with fifty quality jumping jacks and six zebra pens
How quickly daft jumping zebras vex by programming in JavaScript
Sphinx of black quartz, judge my vow while coding efficiently

恭喜你完成所有关卡！你的打字技能已经达到了专业水平！🎉
继续练习，保持手感，成为打字大师！💪`
    ];
    
    return levels[currentFingerLevel];
}

// 初始化默认文本
function initDefaultText() {
    loadTemplate(currentTemplate);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化所有DOM元素
    fileInput = document.getElementById('fileInput');
    fullscreenBtn = document.getElementById('fullscreenBtn');
    fullscreenBtnFs = document.getElementById('fullscreenBtnFs');
    fontSize = document.getElementById('fontSize');
    fontSizeValue = document.getElementById('fontSizeValue');
    backgroundTheme = document.getElementById('backgroundTheme');
    customBgGroup = document.getElementById('customBgGroup');
    customBgColor = document.getElementById('customBgColor');
    customBgImageGroup = document.getElementById('customBgImageGroup');
    bgImageInput = document.getElementById('bgImageInput');
    zebraContainer = document.getElementById('zebraContainer');
    accuracyDisplay = document.getElementById('accuracy');
    wpmDisplay = document.getElementById('wpm');
    progressDisplay = document.getElementById('progress');
    accuracyDisplayFs = document.getElementById('accuracy-fs');
    wpmDisplayFs = document.getElementById('wpm-fs');
    progressDisplayFs = document.getElementById('progress-fs');
    fileInputGroup = document.getElementById('fileInputGroup');
    fullscreenToolbar = document.querySelector('.fullscreen-toolbar');
    templateButtons = document.querySelectorAll('.template-btn');
    templateButtonsFs = document.querySelectorAll('.fullscreen-toolbar .template-btn');
    
    // 设置默认背景为绿色护眼
    if (backgroundTheme) {
        backgroundTheme.value = 'green-eyecare';
    }
    
    // 设置事件监听器
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', toggleFullscreen);
    }
    if (fullscreenBtnFs) {
        fullscreenBtnFs.addEventListener('click', toggleFullscreen);
    }
    if (fontSize) {
        fontSize.addEventListener('input', updateFontSize);
    }
    if (backgroundTheme) {
        backgroundTheme.addEventListener('change', updateBackgroundTheme);
    }
    if (customBgColor) {
        customBgColor.addEventListener('input', updateCustomBackground);
    }
    if (bgImageInput) {
        bgImageInput.addEventListener('change', handleBackgroundImage);
    }
    
    // 现在安全地初始化默认文本和字体大小
    updateFontSize(); // 应用默认字体大小（60px）
    initDefaultText();
    
    // 应用背景主题
    if (backgroundTheme) {
        updateBackgroundTheme();
    }
    
    // 设置模板按钮事件监听器
    templateButtons.forEach(button => {
        button.addEventListener('click', () => {
            // 移除所有按钮的active类
            templateButtons.forEach(btn => btn.classList.remove('active'));
            templateButtonsFs.forEach(btn => btn.classList.remove('active'));
            
            // 为当前点击的按钮添加active类
            button.classList.add('active');
            
            // 找到对应的全屏按钮并激活
            const templateType = button.dataset.template;
            const fsButton = document.querySelector(`.fullscreen-toolbar .template-btn[data-template="${templateType}"]`);
            if (fsButton) {
                fsButton.classList.add('active');
            }
            
            // 加载对应的模板
            loadTemplate(templateType);
        });
    });
    
    templateButtonsFs.forEach(button => {
        button.addEventListener('click', () => {
            // 移除所有按钮的active类
            templateButtons.forEach(btn => btn.classList.remove('active'));
            templateButtonsFs.forEach(btn => btn.classList.remove('active'));
            
            // 为当前点击的按钮添加active类
            button.classList.add('active');
            
            // 找到对应的普通按钮并激活
            const templateType = button.dataset.template;
            const normalButton = document.querySelector(`.template-menu .template-btn[data-template="${templateType}"]`);
            if (normalButton) {
                normalButton.classList.add('active');
            }
            
            // 加载对应的模板
            loadTemplate(templateType);
        });
    });
});
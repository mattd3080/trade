// Animated counter for stats
function animateValue(id, start, end, duration, suffix = '') {
    const obj = document.getElementById(id);
    const range = end - start;
    const minTimer = 50;
    let stepTime = Math.abs(Math.floor(duration / range));
    stepTime = Math.max(stepTime, minTimer);
    const startTime = new Date().getTime();
    const endTime = startTime + duration;
    let timer;

    function run() {
        const now = new Date().getTime();
        const remaining = Math.max((endTime - now) / duration, 0);
        const value = Math.round(end - (remaining * range));
        obj.innerHTML = value.toLocaleString() + suffix;
        if (value == end) {
            clearInterval(timer);
        }
    }

    timer = setInterval(run, stepTime);
    run();
}

// Initialize stats animation on page load
window.addEventListener('load', () => {
    setTimeout(() => {
        animateValue("trades", 0, 6, 2000);
        animateValue("apy", 0, 42, 2000);
        animateValue("users", 0, 8, 2000);
    }, 500);
});

// Enhanced Performance Chart with interactive features
function drawPerformanceChart() {
    const canvas = document.getElementById('performanceChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const tooltip = document.getElementById('chartTooltip');
    
    // Make canvas responsive
    function resizeCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Generate more realistic trading data
    const generateData = (points = 100) => {
        const data = [];
        let value = 100000;
        const now = Date.now();
        
        for (let i = 0; i < points; i++) {
            const change = (Math.random() - 0.45) * 2000;
            value = Math.max(80000, value + change);
            data.push({
                time: now - (points - i) * 3600000,
                value: value,
                volume: Math.random() * 100000 + 50000
            });
        }
        return data;
    };
    
    let chartData = generateData();
    
    // Draw the main chart
    function drawChart() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        
        // Find min/max values
        const values = chartData.map(d => d.value);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const valueRange = maxValue - minValue;
        
        // Draw grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = padding + (i / 5) * chartHeight;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(canvas.width - padding, y);
            ctx.stroke();
            
            // Draw value labels
            const value = maxValue - (i / 5) * valueRange;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.font = '10px Inter';
            ctx.fillText(`$${(value / 1000).toFixed(0)}k`, 5, y);
        }
        
        // Draw the area fill
        const gradient = ctx.createLinearGradient(0, padding, 0, canvas.height - padding);
        gradient.addColorStop(0, 'rgba(124, 58, 237, 0.3)');
        gradient.addColorStop(1, 'rgba(124, 58, 237, 0.02)');
        
        ctx.beginPath();
        ctx.moveTo(padding, canvas.height - padding);
        
        chartData.forEach((point, i) => {
            const x = padding + (i / (chartData.length - 1)) * chartWidth;
            const y = padding + (1 - (point.value - minValue) / valueRange) * chartHeight;
            
            if (i === 0) {
                ctx.lineTo(x, y);
            } else {
                const prevX = padding + ((i - 1) / (chartData.length - 1)) * chartWidth;
                const prevY = padding + (1 - (chartData[i - 1].value - minValue) / valueRange) * chartHeight;
                const cp1x = prevX + (x - prevX) / 2;
                const cp1y = prevY;
                const cp2x = cp1x;
                const cp2y = y;
                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
            }
        });
        
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Draw the main line
        const lineGradient = ctx.createLinearGradient(padding, 0, canvas.width - padding, 0);
        lineGradient.addColorStop(0, '#7c3aed');
        lineGradient.addColorStop(0.5, '#3b82f6');
        lineGradient.addColorStop(1, '#06b6d4');
        
        ctx.beginPath();
        chartData.forEach((point, i) => {
            const x = padding + (i / (chartData.length - 1)) * chartWidth;
            const y = padding + (1 - (point.value - minValue) / valueRange) * chartHeight;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                const prevX = padding + ((i - 1) / (chartData.length - 1)) * chartWidth;
                const prevY = padding + (1 - (chartData[i - 1].value - minValue) / valueRange) * chartHeight;
                const cp1x = prevX + (x - prevX) / 2;
                const cp1y = prevY;
                const cp2x = cp1x;
                const cp2y = y;
                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
            }
        });
        
        ctx.strokeStyle = lineGradient;
        ctx.lineWidth = 3;
        ctx.shadowColor = '#7c3aed';
        ctx.shadowBlur = 10;
        ctx.stroke();
        
        // Draw moving average line
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        
        const maWindow = 20;
        chartData.forEach((point, i) => {
            if (i >= maWindow) {
                const maValues = chartData.slice(i - maWindow, i).map(p => p.value);
                const ma = maValues.reduce((a, b) => a + b) / maValues.length;
                const x = padding + (i / (chartData.length - 1)) * chartWidth;
                const y = padding + (1 - (ma - minValue) / valueRange) * chartHeight;
                
                if (i === maWindow) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
        });
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    // Mouse interaction
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const dataIndex = Math.round(((x - padding) / chartWidth) * (chartData.length - 1));
        
        if (dataIndex >= 0 && dataIndex < chartData.length) {
            const point = chartData[dataIndex];
            tooltip.innerHTML = `
                <div style="font-size: 12px; color: #9ca3af;">
                    ${new Date(point.time).toLocaleString()}
                </div>
                <div style="font-size: 14px; font-weight: 600;">
                    $${point.value.toLocaleString()}
                </div>
                <div style="font-size: 12px; color: #10b981;">
                    Vol: ${(point.volume / 1000).toFixed(0)}k
                </div>
            `;
            tooltip.style.display = 'block';
            tooltip.style.left = e.clientX + 10 + 'px';
            tooltip.style.top = e.clientY - 30 + 'px';
        }
    });
    
    canvas.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
    });
    
    // Animate chart updates
    function updateChart() {
        // Add new data point
        const lastValue = chartData[chartData.length - 1].value;
        const change = (Math.random() - 0.45) * 1000;
        chartData.push({
            time: Date.now(),
            value: Math.max(80000, lastValue + change),
            volume: Math.random() * 100000 + 50000
        });
        
        // Keep only last 100 points
        if (chartData.length > 100) {
            chartData.shift();
        }
        
        drawChart();
        
        // Update portfolio value
        const portfolioEl = document.getElementById('portfolioValue');
        if (portfolioEl) {
            const currentValue = chartData[chartData.length - 1].value;
            portfolioEl.textContent = currentValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    }
    
    drawChart();
    setInterval(updateChart, 3000);
}

// Draw mini charts for metric cards
function drawMiniCharts() {
    // Mini Chart 1 - Weekly Return
    const canvas1 = document.getElementById('miniChart1');
    if (canvas1) {
        const ctx = canvas1.getContext('2d');
        canvas1.width = canvas1.offsetWidth;
        canvas1.height = canvas1.offsetHeight;
        
        const data = Array.from({length: 20}, (_, i) => 50 + i * 15 + Math.random() * 10);
        
        ctx.beginPath();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        
        data.forEach((value, i) => {
            const x = (i / (data.length - 1)) * canvas1.width;
            const y = canvas1.height - (value / 350) * canvas1.height;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }
    
    // Volume Chart - Daily Volume
    const volumeCanvas = document.getElementById('volumeChart');
    if (volumeCanvas) {
        const ctx = volumeCanvas.getContext('2d');
        volumeCanvas.width = volumeCanvas.offsetWidth;
        volumeCanvas.height = volumeCanvas.offsetHeight;
        
        // Sample daily volumes (in millions)
        const volumes = [7.2, 8.5, 6.8, 9.2, 8.4, 7.9, 8.1];
        const maxVolume = Math.max(...volumes);
        const barWidth = volumeCanvas.width / volumes.length;
        const padding = 5;
        
        volumes.forEach((volume, i) => {
            const height = (volume / maxVolume) * volumeCanvas.height * 0.8;
            const x = i * barWidth + padding;
            const y = volumeCanvas.height - height;
            
            // Create gradient for bars
            const gradient = ctx.createLinearGradient(0, y, 0, volumeCanvas.height);
            gradient.addColorStop(0, '#7c3aed');
            gradient.addColorStop(0.5, '#3b82f6');
            gradient.addColorStop(1, '#06b6d4');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - padding * 2, height);
            
            // Add value labels on top of bars
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '10px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`$${volume}M`, x + (barWidth - padding * 2) / 2, y - 5);
        });
        
        // Draw baseline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, volumeCanvas.height);
        ctx.lineTo(volumeCanvas.width, volumeCanvas.height);
        ctx.stroke();
    }
}

// Draw sparkline charts
function drawSparklines() {
    const sparklines = ['spark1', 'spark2', 'spark3', 'spark4'];
    
    sparklines.forEach(id => {
        const canvas = document.getElementById(id);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        
        const data = Array.from({length: 15}, () => Math.random() * canvas.height);
        
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.5)';
        ctx.lineWidth = 1;
        
        data.forEach((value, i) => {
            const x = (i / (data.length - 1)) * canvas.width;
            const y = value;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
    });
}

// Animate trading activity feed
function animateTradingFeed() {
    const feed = document.querySelector('.activity-feed');
    if (!feed) return;
    
    const pairs = ['SOL/USDC', 'RAY/SOL', 'ORCA/USDC', 'JUP/SOL', 'BONK/USDC', 'SRM/USDC'];
    const actions = ['BUY', 'SELL'];
    
    setInterval(() => {
        const newItem = document.createElement('div');
        newItem.className = 'activity-item';
        const action = actions[Math.floor(Math.random() * actions.length)];
        const pair = pairs[Math.floor(Math.random() * pairs.length)];
        const amount = (Math.random() * 1000 + 100).toFixed(2);
        const price = (Math.random() * 100 + 0.1).toFixed(2);
        const profit = (Math.random() * 500 - 100).toFixed(2);
        
        newItem.innerHTML = `
            <div class="activity-icon ${action.toLowerCase()}">${action === 'BUY' ? '↑' : '↓'}</div>
            <div class="activity-details">
                <span class="activity-action">${action}</span>
                <span class="activity-pair">${pair}</span>
                <span class="activity-amount">${amount} @ $${price}</span>
            </div>
            <div class="activity-time">Just now</div>
            <div class="activity-profit ${profit > 0 ? 'positive' : 'negative'}">
                ${profit > 0 ? '+' : ''}$${Math.abs(profit)}
            </div>
        `;
        
        feed.insertBefore(newItem, feed.firstChild);
        
        // Remove old items
        while (feed.children.length > 5) {
            feed.removeChild(feed.lastChild);
        }
        
        // Update times
        Array.from(feed.children).forEach((item, index) => {
            if (index > 0) {
                const timeEl = item.querySelector('.activity-time');
                if (timeEl) {
                    timeEl.textContent = `${index * 2} min ago`;
                }
            }
        });
    }, 5000);
}

// Time range selector
function initTimeRangeSelector() {
    const buttons = document.querySelectorAll('.time-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            buttons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            // Redraw chart with new time range
            drawPerformanceChart();
        });
    });
}

// Animate trade counter
function animateTradeCounter() {
    const counter = document.getElementById('tradeCount');
    if (!counter) return;
    
    let count = 1284392;
    setInterval(() => {
        count += Math.floor(Math.random() * 5 + 1);
        counter.textContent = count.toLocaleString();
    }, 2000);
}

// Initialize all components
setTimeout(() => {
    drawPerformanceChart();
    drawMiniCharts();
    drawSparklines();
    animateTradingFeed();
    initTimeRangeSelector();
    animateTradeCounter();
}, 100);

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize mini charts when they're ready
setTimeout(() => {
    drawMiniCharts();
    drawSparklines();
}, 500);

// Add parallax effect to hero elements
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('.hero-logo');
    const speed = 0.5;
    
    if (parallax) {
        parallax.style.transform = `translateY(${scrolled * speed}px)`;
    }
});

// Add intersection observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe feature cards and steps
document.querySelectorAll('.feature-card, .step').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s, transform 0.6s';
    observer.observe(el);
});

// Add typing effect to hero title
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Start typing effect after page loads
window.addEventListener('load', () => {
    const title = document.querySelector('.hero-title');
    if (title) {
        const originalText = title.textContent;
        typeWriter(title, originalText, 50);
    }
});

// Add random twinkling stars
function createStar() {
    const star = document.createElement('div');
    star.style.position = 'fixed';
    star.style.width = '2px';
    star.style.height = '2px';
    star.style.background = 'white';
    star.style.borderRadius = '50%';
    star.style.left = Math.random() * window.innerWidth + 'px';
    star.style.top = Math.random() * window.innerHeight + 'px';
    star.style.animation = `twinkle ${3 + Math.random() * 3}s linear infinite`;
    star.style.zIndex = '-1';
    document.body.appendChild(star);
    
    setTimeout(() => {
        star.remove();
    }, 6000);
}

// Create stars periodically
setInterval(createStar, 500);
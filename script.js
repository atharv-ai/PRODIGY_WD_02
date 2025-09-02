class Stopwatch {
    constructor() {
       
        this.startTime = 0;
        this.elapsedTime = 0;
        this.isRunning = false;
        this.intervalId = null;
        this.lapCount = 0;
        
        this.timeDisplay = document.getElementById('timeDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.lapTimes = document.getElementById('lapTimes');
        this.exportBtn = document.getElementById('exportBtn');
        
        this.laps = [];
        
        this.initializeEventListeners();
        
        this.updateDisplay();
        this.showEmptyLapsMessage();
    }
    
    initializeEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.lap());
        this.exportBtn.addEventListener('click', () => this.exportLaps());
    }
    
    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.isRunning = true;
            
            // Update button states
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.lapBtn.disabled = false;
            
            // Start the interval to update the display
            this.intervalId = setInterval(() => {
                this.elapsedTime = Date.now() - this.startTime;
                this.updateDisplay();
            }, 10);
        }
    }
    
    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            clearInterval(this.intervalId);
            
            // Update button states
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
        }
    }
    
    reset() {
        this.isRunning = false;
        clearInterval(this.intervalId);
        this.elapsedTime = 0;
        this.lapCount = 0;
        
        // Reset button states
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.lapBtn.disabled = true;
        
        // Reset display
        this.updateDisplay();
        this.clearLaps();
    }
    
    lap() {
        if (this.isRunning) {
            this.lapCount++;
            const lapTime = this.elapsedTime;
            const formattedTime = this.formatTime(lapTime);
            
            this.addLapToDisplay(this.lapCount, formattedTime);
        }
    }
    
    updateDisplay() {
        const time = this.formatTime(this.elapsedTime);
        this.timeDisplay.textContent = `${time.minutes}:${time.seconds}:${time.milliseconds}`;
    }
    
    formatTime(timeInMs) {
        const totalSeconds = Math.floor(timeInMs / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor((timeInMs % 1000) / 10);
        
        return {
            minutes: minutes.toString().padStart(2, '0'),
            seconds: seconds.toString().padStart(2, '0'),
            milliseconds: milliseconds.toString().padStart(2, '0')
        };
    }
    
    addLapToDisplay(lapNumber, formattedTime) {
        // Remove empty message if it exists
        const emptyMessage = this.lapTimes.querySelector('.empty-laps');
        if (emptyMessage) {
            emptyMessage.remove();
        }
        
        // Create lap data object
        const lapData = {
            id: `lap-${lapNumber}`,
            number: lapNumber,
            name: `Lap ${lapNumber}`,
            time: formattedTime,
            timeString: `${formattedTime.minutes}:${formattedTime.seconds}:${formattedTime.milliseconds}`
        };
        
        // Add to laps array
        this.laps.unshift(lapData);
        
        // Create lap time element
        const lapElement = document.createElement('div');
        lapElement.className = 'lap-time';
        lapElement.dataset.lapId = lapData.id;
        lapElement.innerHTML = `
            <span class="lap-name" contenteditable="false">${lapData.name}</span>
            <span class="lap-duration">${lapData.timeString}</span>
            <div class="lap-actions">
                <button class="edit-btn" title="Edit name">✏️</button>
                <button class="delete-btn" title="Delete lap">🗑️</button>
            </div>
        `;
        
        // Add event listeners for the new lap
        this.addLapEventListeners(lapElement, lapData);
        
        // Add to the beginning of lap times (newest first)
        this.lapTimes.insertBefore(lapElement, this.lapTimes.firstChild);
        
        // Add animation
        lapElement.style.opacity = '0';
        lapElement.style.transform = 'translateY(-10px)';
        
        // Trigger animation
        setTimeout(() => {
            lapElement.style.transition = 'all 0.3s ease';
            lapElement.style.opacity = '1';
            lapElement.style.transform = 'translateY(0)';
        }, 10);
    }
    
    addLapEventListeners(lapElement, lapData) {
        const lapName = lapElement.querySelector('.lap-name');
        const editBtn = lapElement.querySelector('.edit-btn');
        const deleteBtn = lapElement.querySelector('.delete-btn');
        
        // Edit lap name functionality
        const editLapName = () => {
            lapName.contentEditable = true;
            lapName.classList.add('editing');
            lapName.focus();
            
            // Select all text
            const range = document.createRange();
            range.selectNodeContents(lapName);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
        };
        
        const saveLapName = () => {
            lapName.contentEditable = false;
            lapName.classList.remove('editing');
            
            // Update lap data
            const newName = lapName.textContent.trim() || `Lap ${lapData.number}`;
            lapName.textContent = newName;
            lapData.name = newName;
            
            // Update in laps array
            const lapIndex = this.laps.findIndex(lap => lap.id === lapData.id);
            if (lapIndex !== -1) {
                this.laps[lapIndex].name = newName;
            }
        };
        
        // Double-click to edit
        lapName.addEventListener('dblclick', editLapName);
        
        // Edit button click
        editBtn.addEventListener('click', editLapName);
        
        // Save on Enter or blur
        lapName.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                lapName.blur();
            }
        });
        
        lapName.addEventListener('blur', saveLapName);
        
        // Delete lap functionality
        deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this lap?')) {
                // Remove from laps array
                const lapIndex = this.laps.findIndex(lap => lap.id === lapData.id);
                if (lapIndex !== -1) {
                    this.laps.splice(lapIndex, 1);
                }
                
                // Remove from DOM with animation
                lapElement.style.transition = 'all 0.3s ease';
                lapElement.style.transform = 'translateX(-100%)';
                lapElement.style.opacity = '0';
                
                setTimeout(() => {
                    lapElement.remove();
                    
                    // Show empty message if no laps left
                    if (this.laps.length === 0) {
                        this.showEmptyLapsMessage();
                    }
                }, 300);
            }
        });
    }
    
    clearLaps() {
        this.laps = [];
        this.lapTimes.innerHTML = '';
        this.showEmptyLapsMessage();
    }
    
    showEmptyLapsMessage() {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-laps';
        emptyMessage.textContent = 'No lap times recorded yet. Start the timer and click "Lap" to record lap times.';
        this.lapTimes.appendChild(emptyMessage);
    }
    
    // Export lap data functionality
    exportLaps() {
        if (this.laps.length === 0) {
            alert('No lap data to export!');
            return;
        }
        
        const data = {
            exportDate: new Date().toISOString(),
            totalLaps: this.laps.length,
            laps: this.laps
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `stopwatch-laps-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}

document.addEventListener('keydown', (event) => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
    }
    
    switch(event.code) {
        case 'Space':
            event.preventDefault();
            if (stopwatch.isRunning) {
                stopwatch.pause();
            } else {
                stopwatch.start();
            }
            break;
        case 'KeyR':
            event.preventDefault();
            stopwatch.reset();
            break;
        case 'KeyL':
            event.preventDefault();
            if (stopwatch.isRunning) {
                stopwatch.lap();
            }
            break;
    }
});

let stopwatch;

document.addEventListener('DOMContentLoaded', () => {
    stopwatch = new Stopwatch();
    
    document.getElementById('startBtn').title = 'Start (Spacebar)';
    document.getElementById('pauseBtn').title = 'Pause (Spacebar)';
    document.getElementById('resetBtn').title = 'Reset (R key)';
    document.getElementById('lapBtn').title = 'Lap (L key)';
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden && stopwatch && stopwatch.isRunning) {
        stopwatch.hiddenTime = Date.now();
    } else if (!document.hidden && stopwatch && stopwatch.isRunning && stopwatch.hiddenTime) {
        const timeHidden = Date.now() - stopwatch.hiddenTime;
        stopwatch.startTime += timeHidden;
        stopwatch.hiddenTime = null;
    }
});
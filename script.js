const complexities = {
    bubble: { name: 'Bubble Sort', worst: 'O(n²)', avg: 'O(n²)', best: 'O(n)', space: 'O(1)' },
    insertion: { name: 'Insertion Sort', worst: 'O(n²)', avg: 'O(n²)', best: 'O(n)', space: 'O(1)' },
    selection: { name: 'Selection Sort', worst: 'O(n²)', avg: 'O(n²)', best: 'O(n²)', space: 'O(1)' },
    merge: { name: 'Merge Sort', worst: 'O(n log n)', avg: 'O(n log n)', best: 'O(n log n)', space: 'O(n)' },
    quick: { name: 'Quick Sort', worst: 'O(n²)', avg: 'O(n log n)', best: 'O(n log n)', space: 'O(log n)' }
};

// DOM Elements
const inputRadios = document.querySelectorAll('input[name="inputType"]');
const randomControls = document.getElementById('random-controls');
const customControls = document.getElementById('custom-controls');
const sizeSlider = document.getElementById('size-slider');
const sizeVal = document.getElementById('size-val');
const customInput = document.getElementById('custom-input');
const speedSlider = document.getElementById('speed-slider');
const generateBtn = document.getElementById('generate-btn');
const sortBtn = document.getElementById('sort-btn');
const visualizerGrid = document.getElementById('visualizer-grid');
const algoChecks = document.querySelectorAll('.algo-check');

// Global State
let baseArray = [];
let currentMaxVal = 100;
let isSorting = false;
let stopRequested = false;

// Event Listeners
inputRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'random') {
            randomControls.classList.remove('hidden');
            customControls.classList.add('hidden');
        } else {
            randomControls.classList.add('hidden');
            customControls.classList.remove('hidden');
        }
        generateArray();
    });
});

sizeSlider.addEventListener('input', (e) => {
    sizeVal.textContent = e.target.value;
});

sizeSlider.addEventListener('change', generateArray);

generateBtn.addEventListener('click', generateArray);

sortBtn.addEventListener('click', async () => {
    if (isSorting) return;
    
    const selectedAlgos = Array.from(algoChecks).filter(c => c.checked).map(c => c.value);
    if (selectedAlgos.length === 0) {
        alert("Please select at least one algorithm.");
        return;
    }
    if (baseArray.length === 0) {
        generateArray();
    }

    startSorting(selectedAlgos);
});

// Initialization
function generateArray() {
    if (isSorting) return;
    baseArray = [];
    const isRandom = document.querySelector('input[name="inputType"]:checked').value === 'random';
    
    if (isRandom) {
        const size = parseInt(sizeSlider.value);
        for (let i = 0; i < size; i++) {
            baseArray.push(Math.floor(Math.random() * 100) + 1);
        }
    } else {
        const vals = customInput.value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
        if (vals.length < 2) {
            alert("Please enter at least 2 valid numbers separated by commas.");
            return;
        }
        baseArray = vals;
    }
    currentMaxVal = Math.max(...baseArray);
    
    // Clear grid and show initial state
    visualizerGrid.innerHTML = '';
    visualizerGrid.style.gridTemplateColumns = '1fr';
    
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = `<h2>Array Generated (${baseArray.length} items)</h2><p>Select algorithms and press Start Sorting.</p>`;
    visualizerGrid.appendChild(emptyState);
}

// Layout helper
function updateGridColumns(count) {
    if (count === 1) {
        visualizerGrid.style.gridTemplateColumns = '1fr';
    } else if (count === 2) {
        visualizerGrid.style.gridTemplateColumns = '1fr 1fr';
    } else if (count === 3) {
        visualizerGrid.style.gridTemplateColumns = '1fr 1fr 1fr';
        // For 3, we might need them to stack or wrap depending on width, grid will handle it if we add auto-fit in CSS, but let's keep it simple here.
    } else if (count > 3) {
        visualizerGrid.style.gridTemplateColumns = '1fr 1fr';
    }
}

async function startSorting(selectedAlgos) {
    isSorting = true;
    stopRequested = false;
    sortBtn.disabled = true;
    generateBtn.disabled = true;
    
    visualizerGrid.innerHTML = '';
    updateGridColumns(selectedAlgos.length);

    const promises = [];

    // Setup containers for each selected algo
    selectedAlgos.forEach(algo => {
        const container = document.createElement('div');
        container.className = 'algo-container glass-panel';
        
        const header = document.createElement('div');
        header.className = 'algo-header';
        header.innerHTML = `<span class="algo-title">${complexities[algo].name}</span>`;
        container.appendChild(header);

        const barsWrapper = document.createElement('div');
        barsWrapper.className = 'bars-wrapper';
        
        // Calculate bar width based on container width and array length
        const widthPercent = (100 / baseArray.length) - 0.5; // slight gap

        const localArray = [...baseArray];
        localArray.forEach((val, idx) => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = `${Math.max(5, (val / currentMaxVal) * 100)}%`;
            bar.style.width = `${widthPercent}%`;

            const valSpan = document.createElement('span');
            valSpan.className = 'bar-value';
            valSpan.textContent = val;

            bar.appendChild(valSpan);
            barsWrapper.appendChild(bar);
        });

        container.appendChild(barsWrapper);
        visualizerGrid.appendChild(container);

        // Map algo to its function
        let sortPromise;
        switch (algo) {
            case 'bubble': sortPromise = bubbleSort(localArray, barsWrapper); break;
            case 'insertion': sortPromise = insertionSort(localArray, barsWrapper); break;
            case 'selection': sortPromise = selectionSort(localArray, barsWrapper); break;
            case 'merge': sortPromise = mergeSortHelper(localArray, barsWrapper); break;
            case 'quick': sortPromise = quickSortHelper(localArray, barsWrapper); break;
        }

        promises.push(
            sortPromise.then(() => {
                if (!stopRequested) showComplexity(container, algo);
            })
        );
    });

    await Promise.all(promises);

    isSorting = false;
    sortBtn.disabled = false;
    generateBtn.disabled = false;
}

function showComplexity(container, algo) {
    const template = document.getElementById('complexity-template');
    const clone = template.content.cloneNode(true);
    
    const card = clone.querySelector('.complexity-card');
    card.querySelector('.time-worst').textContent = complexities[algo].worst;
    card.querySelector('.time-avg').textContent = complexities[algo].avg;
    card.querySelector('.time-best').textContent = complexities[algo].best;
    card.querySelector('.space-comp').textContent = complexities[algo].space;
    
    container.appendChild(clone);

    // Color all bars sorted
    const bars = container.querySelectorAll('.bar');
    bars.forEach(bar => {
        bar.className = 'bar sorted';
    });
}

// Helpers
const getDelay = () => {
    const val = parseInt(speedSlider.value);
    // 1 -> 500ms, 100 -> 5ms
    return Math.max(5, 500 - (val * 4.95));
};

const sleep = () => new Promise(resolve => setTimeout(resolve, getDelay()));

function setBarColor(bar, stateClass) {
    bar.className = `bar ${stateClass}`;
}

async function swapVisual(bars, i, j) {
    const tempHeight = bars[i].style.height;
    bars[i].style.height = bars[j].style.height;
    bars[j].style.height = tempHeight;

    const spanI = bars[i].querySelector('.bar-value');
    const spanJ = bars[j].querySelector('.bar-value');
    if (spanI && spanJ) {
        const tempText = spanI.textContent;
        spanI.textContent = spanJ.textContent;
        spanJ.textContent = tempText;
    }
}

// Algorithms

async function bubbleSort(arr, wrapper) {
    const bars = wrapper.children;
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            setBarColor(bars[j], 'comparing');
            setBarColor(bars[j+1], 'comparing');
            await sleep();
            
            if (arr[j] > arr[j+1]) {
                setBarColor(bars[j], 'swapping');
                setBarColor(bars[j+1], 'swapping');
                await sleep();
                
                // Swap in array
                let temp = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = temp;
                
                // Swap visually
                await swapVisual(bars, j, j+1);
            }
            
            setBarColor(bars[j], '');
            setBarColor(bars[j+1], '');
        }
        setBarColor(bars[n-i-1], 'sorted');
    }
    setBarColor(bars[0], 'sorted');
}

async function selectionSort(arr, wrapper) {
    const bars = wrapper.children;
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        setBarColor(bars[minIdx], 'pivot'); // Using pivot color for current min
        
        for (let j = i + 1; j < n; j++) {
            setBarColor(bars[j], 'comparing');
            await sleep();
            
            if (arr[j] < arr[minIdx]) {
                if (minIdx !== i) setBarColor(bars[minIdx], ''); // reset old min
                minIdx = j;
                setBarColor(bars[minIdx], 'pivot');
            } else {
                setBarColor(bars[j], '');
            }
        }
        
        if (minIdx !== i) {
            setBarColor(bars[i], 'swapping');
            setBarColor(bars[minIdx], 'swapping');
            await sleep();
            
            let temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
            
            await swapVisual(bars, i, minIdx);
        }
        
        setBarColor(bars[minIdx], '');
        setBarColor(bars[i], 'sorted');
    }
    setBarColor(bars[n-1], 'sorted');
}

async function insertionSort(arr, wrapper) {
    const bars = wrapper.children;
    const n = arr.length;
    setBarColor(bars[0], 'sorted');
    for (let i = 1; i < n; i++) {
        let key = arr[i];
        let j = i - 1;
        
        setBarColor(bars[i], 'comparing');
        await sleep();
        
        while (j >= 0 && arr[j] > key) {
            setBarColor(bars[j], 'comparing');
            setBarColor(bars[j+1], 'swapping');
            await sleep();
            
            arr[j+1] = arr[j];
            bars[j+1].style.height = bars[j].style.height;
            bars[j+1].querySelector('.bar-value').textContent = bars[j].querySelector('.bar-value').textContent;
            
            setBarColor(bars[j], 'sorted');
            setBarColor(bars[j+1], 'sorted');
            j--;
        }
        arr[j+1] = key;
        bars[j+1].style.height = `${Math.max(5, (key / currentMaxVal) * 100)}%`;
        bars[j+1].querySelector('.bar-value').textContent = key;
        setBarColor(bars[j+1], 'sorted');
    }
}

// Merge Sort
async function mergeSortHelper(arr, wrapper) {
    await mergeSort(arr, 0, arr.length - 1, wrapper);
}

async function mergeSort(arr, l, r, wrapper) {
    if (l >= r) return;
    const m = l + Math.floor((r - l) / 2);
    await mergeSort(arr, l, m, wrapper);
    await mergeSort(arr, m + 1, r, wrapper);
    await merge(arr, l, m, r, wrapper);
}

async function merge(arr, l, m, r, wrapper) {
    const bars = wrapper.children;
    const n1 = m - l + 1;
    const n2 = r - m;
    const L = new Array(n1);
    const R = new Array(n2);
    
    for (let i = 0; i < n1; i++) L[i] = arr[l + i];
    for (let j = 0; j < n2; j++) R[j] = arr[m + 1 + j];
    
    let i = 0, j = 0, k = l;
    
    while (i < n1 && j < n2) {
        setBarColor(bars[l+i], 'comparing');
        setBarColor(bars[m+1+j], 'comparing');
        await sleep();
        
        if (L[i] <= R[j]) {
            arr[k] = L[i];
            bars[k].style.height = `${Math.max(5, (L[i] / currentMaxVal) * 100)}%`;
            bars[k].querySelector('.bar-value').textContent = L[i];
            setBarColor(bars[k], 'swapping');
            i++;
        } else {
            arr[k] = R[j];
            bars[k].style.height = `${Math.max(5, (R[j] / currentMaxVal) * 100)}%`;
            bars[k].querySelector('.bar-value').textContent = R[j];
            setBarColor(bars[k], 'swapping');
            j++;
        }
        await sleep();
        setBarColor(bars[k], 'sorted');
        k++;
    }
    
    while (i < n1) {
        arr[k] = L[i];
        bars[k].style.height = `${Math.max(5, (L[i] / currentMaxVal) * 100)}%`;
        bars[k].querySelector('.bar-value').textContent = L[i];
        setBarColor(bars[k], 'swapping');
        await sleep();
        setBarColor(bars[k], 'sorted');
        i++;
        k++;
    }
    
    while (j < n2) {
        arr[k] = R[j];
        bars[k].style.height = `${Math.max(5, (R[j] / currentMaxVal) * 100)}%`;
        bars[k].querySelector('.bar-value').textContent = R[j];
        setBarColor(bars[k], 'swapping');
        await sleep();
        setBarColor(bars[k], 'sorted');
        j++;
        k++;
    }
}

// Quick Sort
async function quickSortHelper(arr, wrapper) {
    await quickSort(arr, 0, arr.length - 1, wrapper);
}

async function quickSort(arr, low, high, wrapper) {
    if (low < high) {
        const pi = await partition(arr, low, high, wrapper);
        await quickSort(arr, low, pi - 1, wrapper);
        await quickSort(arr, pi + 1, high, wrapper);
    } else if (low >= 0 && high >= 0 && low === high) {
        setBarColor(wrapper.children[low], 'sorted');
    }
}

async function partition(arr, low, high, wrapper) {
    const bars = wrapper.children;
    const pivot = arr[high];
    setBarColor(bars[high], 'pivot');
    await sleep();
    
    let i = low - 1;
    
    for (let j = low; j <= high - 1; j++) {
        setBarColor(bars[j], 'comparing');
        await sleep();
        
        if (arr[j] < pivot) {
            i++;
            if (i !== j) {
                setBarColor(bars[i], 'swapping');
                setBarColor(bars[j], 'swapping');
                await sleep();
                
                let temp = arr[i];
                arr[i] = arr[j];
                arr[j] = temp;
                await swapVisual(bars, i, j);
            }
            setBarColor(bars[i], '');
        }
        setBarColor(bars[j], '');
    }
    
    if (i + 1 !== high) {
        setBarColor(bars[i+1], 'swapping');
        setBarColor(bars[high], 'swapping');
        await sleep();
        
        let temp = arr[i+1];
        arr[i+1] = arr[high];
        arr[high] = temp;
        await swapVisual(bars, i+1, high);
    }
    
    setBarColor(bars[high], '');
    setBarColor(bars[i+1], 'sorted'); // pivot is now in correct place
    return i + 1;
}

// Start with empty array generated to 30 elements
generateArray();

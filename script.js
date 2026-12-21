const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d')
ctx.textAlign = "center";
ctx.textBaseline = "alphabetic";
ctx.scale(0.5, 0.5);

document.getElementById("parametersForm").addEventListener("submit", function(event) {
    event.preventDefault();
});

let matrix = [];
let matrix2 = [];
let size = 32;
let modVal = 4;
let modVal2 = NaN;
let showNum = true;
let gridSize = 1;
const cellSize = 50;

let fontSize = 30;
const fontFamily = "sans-serif";
const innerPadding = 2;

let startColor = [0xff, 0xff, 0xff];
let endColor = [0xff, 0xff, 0xff];
let zeroColor = [0xff, 0xff, 0xff];
let colorThreshold = 1;
let colorSetting = "gradientExcluding0";

let lowVal = 1;
let valInterval = 1;
let valInterval2 = 1;

const baseX = 0;
const baseY = 0;

update();

function update() {
    readInputs();
    canvas.width = size * cellSize;
    canvas.height = size * cellSize;
    matrix = buildMatrix(modVal);
    if (!(isNaN(modVal2))) { matrix2 = buildMatrix(modVal2); }
    findValueRange();
    drawMatrix();
}

function changeColorSetting(selectedSetting) {
    const fieldsets = document.querySelectorAll("#gradient, #gradientExcluding0, #threshold");
    fieldsets.forEach(fieldset => {
        const shown = fieldset.id === selectedSetting;
        fieldset.hidden = !shown;
        fieldset.disabled = !shown;
        if (shown) { colorSetting = selectedSetting; }
    });
}

function readInputs() {
    let sizeInput = document.getElementById("size").valueAsNumber;
    if (!(isNaN(sizeInput))) {
        size = sizeInput;
    }
    modVal = document.getElementById("modVal").valueAsNumber;
    modVal2 = document.getElementById("modVal2").valueAsNumber;
    gridSize = document.getElementById("gridSize").valueAsNumber;
    showNum = document.getElementById("showNum").checked;

    var startColorHex;
    var endColorHex;
    var zeroColorHex;

    switch (colorSetting) {
        case "gradient":
            startColorHex = document.getElementById("gradientStart").value;
            startColor[0] = parseInt(startColorHex.substring(1,3), 16);
            startColor[1] = parseInt(startColorHex.substring(3,5), 16);
            startColor[2] = parseInt(startColorHex.substring(5,7), 16);

            endColorHex = document.getElementById("gradientEnd").value;
            endColor[0] = parseInt(endColorHex.substring(1,3), 16);
            endColor[1] = parseInt(endColorHex.substring(3,5), 16);
            endColor[2] = parseInt(endColorHex.substring(5,7), 16);
            break;
        case "gradientExcluding0":
            zeroColorHex = document.getElementById("zeroColor").value;
            zeroColor[0] = parseInt(zeroColorHex.substring(1,3), 16);
            zeroColor[1] = parseInt(zeroColorHex.substring(3,5), 16);
            zeroColor[2] = parseInt(zeroColorHex.substring(5,7), 16);

            startColorHex = document.getElementById("gradientEx0Start").value;
            startColor[0] = parseInt(startColorHex.substring(1,3), 16);
            startColor[1] = parseInt(startColorHex.substring(3,5), 16);
            startColor[2] = parseInt(startColorHex.substring(5,7), 16);

            endColorHex = document.getElementById("gradientEx0End").value;
            endColor[0] = parseInt(endColorHex.substring(1,3), 16);
            endColor[1] = parseInt(endColorHex.substring(3,5), 16);
            endColor[2] = parseInt(endColorHex.substring(5,7), 16);
            break;
        case "threshold":
            startColorHex = document.getElementById("highColor").value;
            startColor[0] = parseInt(startColorHex.substring(1,3), 16);
            startColor[1] = parseInt(startColorHex.substring(3,5), 16);
            startColor[2] = parseInt(startColorHex.substring(5,7), 16);

            endColorHex = document.getElementById("lowColor").value;
            endColor[0] = parseInt(endColorHex.substring(1,3), 16);
            endColor[1] = parseInt(endColorHex.substring(3,5), 16);
            endColor[2] = parseInt(endColorHex.substring(5,7), 16);

            colorThreshold = document.getElementById("thresholdValue").valueAsNumber;
            break;
        default:
            console.log("color setting not recognized");
    }
}

function findValueRange() {
    if (isNaN(modVal)) {
        lowVal = 1;
        valInterval = matrix[size-1][size-1] - 1;
    } else if (colorSetting === "gradientExcluding0"){
        lowVal = 1;
        valInterval = modVal - 1;
    } else {
        lowVal = 0;
        valInterval = modVal - 1;
    }
    if(!(isNaN(modVal2))) {
        valInterval2 = modVal2 - 1;
    }
}

function buildMatrix(mod) {
    let newMatrix = [];

    for (let i = 0; i < size; i++) {
        let currRow = [];
        for (let j = 0; j < size; j++) {
            if ((i == 0) || (j == 0)) {
                currRow[j] = 1;
            } else if (isNaN(mod)) {
                currRow[j] = currRow[j-1] + newMatrix[i-1][j];
            } else {
                currRow[j] = (currRow[j-1] + newMatrix[i-1][j]) % mod;
            }
        }
        newMatrix[i] = currRow;
    }

    return newMatrix;
}

function drawMatrix() {
    ctx.clearRect(0, 0, (size * cellSize), (size * cellSize));
    let x = baseX;
    let y = baseY;

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            ctx.font = `${fontSize}px ${fontFamily}`

            var cellColor;
            if (isNaN(modVal2)) {
                cellColor = calculateColor(i, j, matrix);
            } else {
                cellColor = averageTwoColors(i, j);
            }
            
            ctx.fillStyle = `#${cellColor[0].toString(16).padStart(2, "0")}${cellColor[1].toString(16).padStart(2, "0")}${cellColor[2].toString(16).padStart(2, "0")}`;
            ctx.fillRect(x, y, cellSize, cellSize);

            if (showNum) {
                let currText = matrix[i][j].toString();

                if (!(isNaN(modVal2))) {
                    currText += "/" + matrix2[i][j];
                }

                let textMetrics = ctx.measureText(currText);

                if (textMetrics.width > (cellSize - (2 * innerPadding))) {
                    let newFontSize = fontSize * ((cellSize - (2 * innerPadding)) / textMetrics.width);
                    ctx.font = `${newFontSize}px ${fontFamily}`
                    textMetrics = ctx.measureText(currText);
                }

                let textX = x + (cellSize / 2) - (textMetrics.width / 2);
                let textY = y + (cellSize / 2) + ((textMetrics.actualBoundingBoxAscent + textMetrics.actualBoundingBoxDescent) / 2);
                ctx.fillStyle = "black";
                ctx.fillText(currText, textX, textY);
            }
            x += cellSize;
        }
        x = baseX;
        y += cellSize;
    }
    drawGrid();
}

function drawGrid() {
    x = baseX;
    y = baseY;
    if(!(isNaN(gridSize))){
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if ((i % gridSize === 0) && (j % gridSize === 0)) {
                    ctx.strokeStyle = "black";
                    ctx.strokeRect(x, y, (x + (cellSize * gridSize)), (y + (cellSize * gridSize)));
                }
                x += cellSize;
            }
            x = baseX;
            y += cellSize;
        }
    }
}

function calculateColor(row, col, selectedMatrix) {
    let num = selectedMatrix[row][col];

    if ((colorSetting === "gradientExcluding0") && (num === 0)) {
        return zeroColor;
    }

    if (colorSetting === "threshold") {
        if (num < colorThreshold) {
            return endColor;
        } else {
            return startColor;
        }
    }

    let newColor = [];
    var proportion;

    if (selectedMatrix === matrix) {
        proportion = (num - lowVal) / valInterval;
    } else {
        proportion = (num - lowVal) / valInterval2;
    }

    for (let i = 0; i < 3; i++) {
        let newRGBVal = endColor[i] + (proportion * (startColor[i] - endColor[i]));
        newColor[i] = Math.round(newRGBVal);
    }

    return newColor;
}

function averageTwoColors(row, col) {
    let color1 = calculateColor(row, col, matrix);
    let color2 = calculateColor(row, col, matrix2);
    let newColor = [];
    for (let i = 0; i < 3; i++) {
        newColor[i] = Math.round((color1[i] + color2[i]) / 2);
    }
    return newColor;
}

function downloadPNG() {
    const a = document.createElement("a");
    document.body.appendChild(a);
    a.href = canvas.toDataURL();
    a.download = "pascals-matrix.png";
    a.click();
    document.body.removeChild(a);
}
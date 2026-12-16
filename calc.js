let dataDump = document.getElementById("dataDump");
let loadData = document.getElementById("loadData");

let sections = document.getElementById("sections");
let addSection = document.getElementById("addSection");
let newSectionCounter = 1;

let assignments = document.getElementById("assignments");
let addAssignment = document.getElementById("addAssignment");
let newAssignmentCounter = 1;

let grades = document.getElementById("grades");
loadData.onclick = _ => {
	// Convert raw text data into useful labels and numbers
	let parsedData = dataDump.value
		.split("\n") // go line by line
		.filter(k => k.indexOf("\t") !== -1) // do not consider lines without \t
		.map(k => k.split("\t")) // table cells are split with \t
		.filter(k => k.length === 6) // remove other \t-using things, leaving only table rows
		.filter(k => !((k[0] === "Total") && (k[1] === ""))) // remove "Total" row
	;
	parsedData = parsedData.map(k => ({
		"name": k[0], // something like "Assessments"
		"weight": parseFloat(k[1].slice(0, -1)) / 100, // something like "60.00%" -> "60.00" -> 60 -> 0.6
		"earned": parseFloat(k[2]), // something like "143.5" -> 143.5
		"maximum": parseFloat(k[3]), // something like "150" -> 150
	})).filter(k => !isNaN(k.weight));
	console.log(parsedData);
	
	if (parsedData.length === 0) {
		alert(`ERROR: No grade sections detected.\n\nMake sure you scroll all the way to the bottom of the gradebook page and copy the ENTIRE table labeled "Totals". Don't miss any of the rows.\n\nAlternatively, if you used Ctrl+A and Ctrl+C, ensure that the table is part of the text you copied.`);
		return;
	}
	
	// Next: Put this newfound data into the sections region
	sections.querySelectorAll(".section").forEach(k => k.remove());
	parsedData.forEach(sectionData => addGradeSection(sectionData));
	document.querySelectorAll(".assocSection").forEach(k => resectionalizeSelect(k, false));
	updateGrades();
};

function addGradeSection (sectionData) {
	let catEl = document.createElement("div");
	catEl.className = "section";
	let text; // later use
	
	let label = document.createElement("input");
	label.type = "text";
	label.className = "label";
	label.value = sectionData.name;
	label.oninput = _ => updateGrades();
	catEl.appendChild(label);
	
	text = document.createElement("span");
	text.textContent = " (";
	catEl.appendChild(text);
	
	let weightInput = document.createElement("input");
	weightInput.className = "weight";
	weightInput.type = "text";
	weightInput.step = "any";
	weightInput.value = sectionData.weight * 100 + "%";
	weightInput.setAttribute("data-oldvalue", weightInput.value);
	weightInput.oninput = e => {
		handleWeightPctgInput(e);
		updateGrades();
	};
	catEl.appendChild(weightInput);
	
	text = document.createElement("span");
	text.textContent = ")";
	catEl.appendChild(text);
	
	catEl.appendChild(document.createElement("br"));
	
	let earnedInput = document.createElement("input");
	earnedInput.className = "earned";
	earnedInput.type = "number";
	earnedInput.step = "any";
	earnedInput.value = sectionData.earned;
	earnedInput.oninput = _ => updateGrades();
	catEl.appendChild(earnedInput);
	
	text = document.createElement("span");
	text.textContent = " / ";
	catEl.appendChild(text);
	
	let maximumInput = document.createElement("input");
	maximumInput.className = "maximum";
	maximumInput.type = "number";
	maximumInput.step = "any";
	maximumInput.value = sectionData.maximum;
	maximumInput.oninput = _ => updateGrades();
	catEl.appendChild(maximumInput);
	
	let removeBtn = document.createElement("button");
	removeBtn.type = "button";
	removeBtn.textContent = "Remove";
	removeBtn.className = "remove";
	removeBtn.onclick = e => {
		e.target.parentNode.remove();
		document.querySelectorAll(".assocSection").forEach(k => resectionalizeSelect(k, true));
		updateGrades();
	};
	catEl.appendChild(removeBtn);
	
	sections.appendChild(catEl);
	document.querySelectorAll(".assocSection").forEach(k => resectionalizeSelect(k, true));
}
addSection.onclick = _ => addGradeSection({
	"name": "New section " + newSectionCounter++,
	"weight": 0,
	"earned": 0,
	"maximum": 0,
});

addAssignment.onclick = _ => {
	let asmtEl = document.createElement("div");
	asmtEl.className = "assignment";
	
	let effect = document.createElement("select");
	effect.className = "effect";
	let addEffect = document.createElement("option");
	addEffect.textContent = "Add assignment with score: ";
	addEffect.value = "add";
	let dropEffect = document.createElement("option");
	dropEffect.textContent = "Drop assignment with score: ";
	dropEffect.value = "drop";
	effect.appendChild(addEffect);
	effect.appendChild(dropEffect);
	effect.oninput = _ => updateGrades();
	asmtEl.appendChild(effect);
	
	let assocSection = document.createElement("select");
	assocSection.className = "assocSection";
	assocSection.oninput = _ => updateGrades();
	resectionalizeSelect(assocSection);
	asmtEl.appendChild(assocSection);
	
	let label = document.createElement("input");
	label.type = "text";
	label.className = "label";
	label.value = ("Assignment " + newAssignmentCounter++);
	label.oninput = _ => updateGrades();
	asmtEl.appendChild(label);
	
	let earnedInput = document.createElement("input");
	earnedInput.className = "earned";
	earnedInput.type = "number";
	earnedInput.step = "any";
	earnedInput.value = 10;
	earnedInput.oninput = _ => updateGrades();
	asmtEl.appendChild(earnedInput);
	
	text = document.createElement("span");
	text.textContent = " / ";
	asmtEl.appendChild(text);
	
	let maximumInput = document.createElement("input");
	maximumInput.className = "maximum";
	maximumInput.type = "number";
	maximumInput.step = "any";
	maximumInput.value = 10;
	maximumInput.oninput = _ => updateGrades();
	asmtEl.appendChild(maximumInput);
	
	let removeBtn = document.createElement("button");
	removeBtn.type = "button";
	removeBtn.textContent = "Remove";
	removeBtn.className = "remove";
	removeBtn.onclick = e => {
		e.target.parentNode.remove();
		updateGrades();
	};
	asmtEl.appendChild(removeBtn);
	
	assignments.appendChild(asmtEl);
	updateGrades();
};

function resectionalizeSelect (select, keep) {
	let oldValue = select.value;
	select.innerHTML = "";
	
	document.querySelectorAll(".section").forEach((section, i) => {
		let sectionOpt = document.createElement("option");
		sectionOpt.textContent = section.querySelector(".label").value;
		sectionOpt.value = i;
		select.appendChild(sectionOpt);
	});
	if (keep) select.value = oldValue;
}

function updateGrades () {
	let lines = [];
	let originals = [];
	let totals = [];
	let assignments = [];
	
	document.querySelectorAll(".assignment").forEach(asmtEl => {
		let multiplier = ((asmtEl.querySelector(".effect").value === "add") ? 1 : -1);
		assignments.push({
			"section": parseInt(asmtEl.querySelector(".assocSection").value),
			"earned": parseFloat(asmtEl.querySelector(".earned").value) * multiplier,
			"maximum": parseFloat(asmtEl.querySelector(".maximum").value) * multiplier,
		})
	});
	
	document.querySelectorAll(".section").forEach((section, i) => {
		let name = section.querySelector(".label").value;
		let weight = parseFloat(section.querySelector(".weight").value.slice(0, -1)) / 100;
		let earned = parseFloat(section.querySelector(".earned").value);
		let maximum = parseFloat(section.querySelector(".maximum").value);
		originals.push({ name, weight, earned, maximum, index: i });
		let addedAssignments = assignments.filter(assignment => assignment.section === i);
		earned += addedAssignments.reduce((acc, cur) => acc + cur.earned, 0);
		maximum += addedAssignments.reduce((acc, cur) => acc + cur.maximum, 0);
		totals.push({ name, weight, earned, maximum, index: i }); // eventually will include added/dropped assignments
		let score = earned / maximum;
		let message = `<b>${name}</b><br>${earned}/${maximum} points${isNaN(score) ? "" : ` (${fmtDec(score * 100, 2)}%)`} resulting in a total grade weight of ${fmtDec((score || 0) * weight * 100, 2)}% out of ${fmtDec(weight * 100, 2)}%.`;
		if (addedAssignments.length) message += `<br>* The ${addedAssignments.length} assignment${(addedAssignments.length === 1) ? "" : "s"} you added to this section changed your overall grade by <b>${fmtDec(
			((score || 0) - ((originals[i].earned / originals[i].maximum) || 0)) * weight * 100, 2
		)}%</b>.`;
		lines.push(message);
	});
	
	grades.innerHTML = "";
	lines.forEach(line => {
		let p = document.createElement("p");
		p.innerHTML = line;
		grades.appendChild(p);
	});
	
	let finalGrade = totals.reduce((acc, cur) => acc + (((cur.earned / cur.maximum) || 0) * cur.weight), 0);
	let finalGradeDeclaration = document.createElement("p");
	finalGradeDeclaration.style.fontWeight = "bold";
	finalGradeDeclaration.textContent = "Your final grade comes out to " + fmtDec(finalGrade * 100, 2) + "%.";
	grades.appendChild(finalGradeDeclaration);
}

function handleWeightPctgInput (e) {
	let target = e.target;
	let oldValue = target.getAttribute("data-oldvalue");
	console.group(oldValue, target.value);
	let { selectionStart, selectionEnd } = target;
	let simplifiedValue = target.value.replace(/[^0-9.]/g, "").split(".");
	if (simplifiedValue.length > 1) simplifiedValue = simplifiedValue[0] + "." + simplifiedValue.slice(1).join("");
	else simplifiedValue = simplifiedValue[0];
	const wasValid = (simplifiedValue.length === (target.value.length - 1)); // if the only difference between the simplified value and a valid number was a % sign, it was valid.
	console.log("simplified", simplifiedValue, "valid", wasValid);
	try {
		let numeric = parseInt(simplifiedValue.replace(".", ""));
		let numMainDigits = (simplifiedValue.indexOf(".") === -1) ? simplifiedValue.length : (simplifiedValue.indexOf("."));
		numeric *= 100;
		
		// drop extra digits
		numeric /= Math.pow(10, Math.max(0, numMainDigits - 2)); // reduce the number to within 100%
		while (numeric > 10000) numeric /= 10; // move extra digits to decimals...
		numeric = Math.trunc(numeric); // ... and truncate them out
		
		numeric = numeric / 100;
		console.log(simplifiedValue, numMainDigits, numeric);
		target.value = numeric + "%";
		if (wasValid) {
			let newPos = selectionStart;
			console.log("simplified len", simplifiedValue.length, "old len", oldValue.length);
			target.setSelectionRange(newPos, newPos);
		}
		else target.setSelectionRange(simplifiedValue.length - 1, simplifiedValue.length - 1);
	} catch (err) {
		console.error(err);
		target.value = "%";
		target.setSelectionRange(0, 0);
	}
	target.setAttribute("data-oldvalue", target.value);
	console.groupEnd();
	
	// confirm all sections add to 100%
	let totalWeight = [...document.querySelectorAll(".section .weight")].map(k => parseFloat(k.value.slice(0, -1))).reduce((acc, cur) => acc + cur, 0);
	document.getElementById("weightWarning").style.display = ((totalWeight === 100) ? "none" : "block");
}

function fmtDec (number, decimals) {
	if (decimals < 1) return Math.floor(number).toString();
	let str = (Math.floor(number * Math.pow(10, decimals), decimals) / Math.pow(10, decimals)).toString();
	return (str.indexOf(".") !== -1) ? str.padEnd(str.indexOf(".") + 1 + decimals, "0") : str;
}

let dataDump = document.getElementById("dataDump");
let loadData = document.getElementById("loadData");
let sections = document.getElementById("sections");
let addSection = document.getElementById("addSection");
let newSectionCounter = 1;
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
	}));
	console.log(parsedData);
	
	// Next: Put this newfound data into the sections region
	sections.querySelectorAll(".category").forEach(k => k.remove());
	parsedData.forEach(categoryData => addGradeSection(categoryData));
};

function addGradeSection (categoryData) {
	let catEl = document.createElement("div");
	catEl.className = "category";
	
	let label = document.createElement("label");
	label.textContent = categoryData.name;
	catEl.appendChild(label);
	
	let weightInput = document.createElement("input");
	weightInput.className = "weight";
	weightInput.type = "text";
	weightInput.step = "any";
	weightInput.value = categoryData.weight * 100 + "%";
	weightInput.setAttribute("data-oldvalue", weightInput.value);
	weightInput.oninput = handlePercentageInput;
	catEl.appendChild(weightInput);
	
	let earnedInput = document.createElement("input");
	earnedInput.className = "earned";
	earnedInput.type = "number";
	earnedInput.step = "any";
	earnedInput.value = categoryData.earned;
	catEl.appendChild(earnedInput);
	
	let maximumInput = document.createElement("input");
	maximumInput.className = "maximum";
	maximumInput.type = "number";
	maximumInput.step = "any";
	maximumInput.value = categoryData.maximum;
	catEl.appendChild(maximumInput);
	
	let removeBtn = document.createElement("button");
	removeBtn.type = "button";
	removeBtn.textContent = "Remove";
	removeBtn.onclick = e => {
		e.target.parentNode.remove();
	};
	catEl.appendChild(removeBtn);
	
	sections.appendChild(catEl);
}
addSection.onclick = _ => addGradeSection({
	"name": "New section " + newSectionCounter++,
	"weight": 0,
	"earned": 0,
	"maximum": 0,
});

function handlePercentageInput (e) {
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
	
	// todo: add section total 100% checker
}
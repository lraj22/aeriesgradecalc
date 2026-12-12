let dataDump = document.getElementById("dataDump");
let loadData = document.getElementById("loadData");
let sections = document.getElementById("sections");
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
	parsedData.forEach(categoryData => {
		let catEl = document.createElement("div");
		catEl.className = "category";
		
		let label = document.createElement("label");
		label.textContent = categoryData.name;
		catEl.appendChild(label);
		
		let weightInput = document.createElement("input");
		weightInput.className = "weight";
		weightInput.type = "number";
		weightInput.step = "any";
		weightInput.value = categoryData.weight;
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
		
		sections.appendChild(catEl);
	});
};
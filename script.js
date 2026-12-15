//user inputs goal
let goalInput = document.querySelector("#goalInput");
//user clicks to submit goal
let goalButton = document.querySelector("#goalButton");
//the ul
let goalList = document.querySelector("#goalList");
//text on screen
let goalOutput = document.querySelector("#goalOutput");
//list of goals
let goals = [];

let progress = [];


//string back into array
let savedProgress = localStorage.getItem("progress");
let savedGoals = localStorage.getItem("goals");

if (savedProgress){
    progress = JSON.parse(savedProgress);
}
if(savedGoals){
    goals = JSON.parse(savedGoals);
}

let submitButton = document.querySelector("#submitButton");
let dayDrop = document.querySelector("#curDay");
let categoryDrop = document.querySelector("#curCategory");
let typeDrop = document.querySelector("#curType");
let hourInput = document.querySelector("#hourInput");
//ul
let progressList = document.querySelector("#progressDisplay");
let hrsOutput = document.querySelector("#hrsOutput");
let leetOutput = document.querySelector("#leetOutput");

let difficultyContainer = document.querySelector("#difficultyContainer");

let streakOutput = document.querySelector("#streakOutput");

let categoryChart;
let dayChart;
let leetChart;

let weeklyOutput = document.querySelector("#weeklyOutput");

//array to string
function save(){
    localStorage.setItem("progress", JSON.stringify(progress));
    localStorage.setItem("goals", JSON.stringify(goals));
}
function setScreen(){
    goalList.innerHTML = "";
    if (goals.length == 0){
        goalOutput.textContent = "No current goals yet.";
    }
    else{
        goalOutput.textContent = "";
    }
    for (let i = 0; i < goals.length; i++){
        let curGoal = goals[i];
        let li = document.createElement("li");
        let deleteButton = document.createElement("button");
        deleteButton.dataset.index = i;
        deleteButton.className = "deleteButton";
        li.textContent = curGoal;
        deleteButton.textContent = "X";
        li.appendChild(deleteButton);
        goalList.appendChild(li);
        deleteButton.addEventListener("click", function(){
            //find which button was clicked
            let index = deleteButton.dataset.index;
            //remove goal from array
            goals.splice(index, 1);
            //redraw screen
            setScreen();
            //save new array
            save();
            })
        }
    }

function clearInputs(){
    goalInput.value = "";
}
goalButton.addEventListener("click", function(){
    let typedGoal = goalInput.value;
    if(typedGoal.trim() != ""){
        goals.push(typedGoal.trim());
    }
    clearInputs();
    setScreen();
    save();
})

function setProgress(){
    progressList.innerHTML = "";
    let codingHrs = 0;
    let leetSolved = 0;
    for (let i = 0; i < progress.length; i++){
        let curSub = progress[i];
        let formattedDate = new Date(curSub.date).toLocaleDateString();
        codingHrs += curSub.hours;
        if (curSub.category == "leetcode"){
            leetSolved += 1;
        }
        let liTwo = document.createElement("li");
        let deleteButton2 = document.createElement("button");
        deleteButton2.dataset.index = i;
        deleteButton2.className = "deleteButton2";
        if (curSub.category == "leetcode"){
            liTwo.textContent = formattedDate + " | " + curSub.day + " | " + curSub.category + " | " + curSub.type + " | " + curSub.hours;
        }
        else{
            liTwo.textContent = formattedDate + " | " + curSub.day + " | " + curSub.category + " | " + curSub.hours;
        }
        deleteButton2.textContent = "X";
        liTwo.appendChild(deleteButton2);
        progressList.appendChild(liTwo);
        deleteButton2.addEventListener("click", function(){
            let index = deleteButton2.dataset.index;
            progress.splice(index, 1);
            setProgress();
            calcStreaks();
            createCategoryChart();
            createDayChart();
            createLeetChart();
            save();
            calcWeeklyStat();
        })
    }
    hrsOutput.textContent = "Total Coding Hours: " + codingHrs;
    leetOutput.textContent = "Total Leetcode Solved: " + leetSolved;
}
submitButton.addEventListener("click", function(){
    if (hourInput.value.trim() == ""){
        alert("Please enter your coding hours.");
        return;
    }
    let hrsCheck = Number(hourInput.value.trim());
    if (isNaN(hrsCheck) || hrsCheck < 0){
        alert("Please enter a valid number.");
        return;
    }
    progress.push({
        date: new Date(),
        day: dayDrop.value,
        category: categoryDrop.value,
        type: categoryDrop.value == "leetcode" ? typeDrop.value : "",
        hours: hrsCheck
    });
    setProgress();
    calcStreaks();
    createCategoryChart();
    createDayChart();
    createLeetChart();
    hourInput.value = "";
    save();
    calcWeeklyStat();
})

function calcStreaks(){
    let dates = [];
    for (let i = 0; i < progress.length; i++){
        //convert back to date object
        let objDate = new Date(progress[i].date);
        dates.push(objDate.toDateString());
    }
    //this is a set
    let uniqueDates = new Set(dates);
    //this is an array
    let sortedDates = Array.from(uniqueDates);
    sortedDates.sort(function(a,b){
        //sorts oldest to newest
        return new Date(a) - new Date(b);
        });
        if(sortedDates.length == 0){
            streakOutput.textContent = "Current Streak: 0 days";
            return;
        }
        let today = new Date().toDateString();
        let lastDay = sortedDates[sortedDates.length - 1];

        if(lastDay != today){
            streakOutput.textContent = "Current Streak: 0 days";
            return;
        }
        let streak = 1;
        for (let i = sortedDates.length - 1; i > 0; i--){
            let prevDay = new Date(sortedDates[i-1]);
            let curDay = new Date(sortedDates[i]);
            //hrs in a day converted to milliseconds
            if(curDay - prevDay == 24 * 60 * 60 * 1000){
                streak++;
            }
            else{
                break;
            }
        }
    if (streak == 1){
        streakOutput.textContent = "Current Streak: " + streak + " day";
    }
    else{
        streakOutput.textContent = "Current Streak: " + streak + " days";
    }
}

categoryDrop.addEventListener("change", function(){
    if (categoryDrop.value == "project"){
        difficultyContainer.style.display = "none";
    }
    else{
        difficultyContainer.style.display = "block";
    }
})

function createCategoryChart(){
    //empty object
    let categories = {};
    for (let i = 0; i < progress.length; i++){
        let category = progress[i].category;
        //checking if we have the category property in the object
        //if not there then it is undefined and we go to the else
        //if category exists add hours to it
        if(categories[category]){
            categories[category] += progress[i].hours;
        }
        //else create it
        else{
            categories[category] =  progress[i].hours;
        }
    }
    //gets leetcode or project
    let chartLabels = Object.keys(categories);
    //gets the hours
    let chartData = Object.values(categories);
    if (categoryChart){
        categoryChart.destroy();
    }
    if(chartData.length == 0){
        return;
    }
    categoryChart = new Chart(
        //find canvas in HTML
        document.querySelector("#categoryChart"),
        {
            type: "pie",
            //what info should the chart display?
            data: {
                labels: chartLabels,
                datasets: [{
                    label: "Coding Hrs",
                    data: chartData
                }]
            },
            options:{
                plugins: {
                    title: {
                        display: true,
                        text:"Coding Hours by Category",
                        color:"antiquewhite"
                    },
                    legend: {
                        labels: {
                            color: "antiquewhite"
                        }
                    }
                }
            }
        }
    )
}

function createDayChart(){
    let days = {};
    for (let i = 0; i < progress.length; i++){
        let day = progress[i].day;
        if (days[day]){
            days[day] += progress[i].hours;
        }
        else{
            days[day] = progress[i].hours;
        }
    }
    let chartLabels2 = Object.keys(days);
    let chartData2 = Object.values(days);
    if (dayChart){
        dayChart.destroy();
    }
    if (chartData2.length == 0){
        return;
    }
    dayChart = new Chart(
        document.querySelector("#dayChart"), 
        {
            type: "bar", 
            data: {
                labels: chartLabels2, 
                datasets: [{
                    label: "Coding Hrs",
                    data: chartData2,
                    backgroundColor: [
                        "red", 
                        "blue", 
                        "green", 
                        "pink", 
                        "yellow", 
                        "orange",
                        "purple"
                    ]
                }]
            },
            options:{
                plugins: {
                    title: {
                        display: true,
                        text:"Coding Hours Per Day",
                        color:"antiquewhite"
                    },
                    legend: {
                        labels: {
                            color: "antiquewhite"
                        }
                    }
                },
                //horizonal and vertical axis labels
                scales: {
                    //x is for the horizonal axis
                    x: {
                        ticks: {
                            color: "antiquewhite"
                        }
                    }
                }
            }
        }
    )

}

function createLeetChart(){
    let leetType = {};
    for (let i = 0; i < progress.length; i++){
        let curCat = progress[i];
        if (curCat.category == "leetcode"){
            let level = curCat.type;
            if (leetType[level]){
                leetType[level] += 1;
            }
            else{
                leetType[level] = 1;
            }
        }
    }
    let chartLabels3 = Object.keys(leetType);
    let chartData3 = Object.values(leetType);
    if (leetChart){
        leetChart.destroy();
    }
    if (chartData3.length == 0){
        return;
    }
    leetChart = new Chart(
        document.querySelector("#leetChart"),
        {
            type: "doughnut",
            data: {
                labels: chartLabels3,
                datasets: [{
                    label: "Category Count",
                    data: chartData3
                }]
            },
            options:{
                plugins: {
                    title: {
                        display: true,
                        text:"Count of Leetcode levels",
                        color:"antiquewhite"
                    },
                    legend: {
                        labels: {
                            color: "antiquewhite"
                        }
                    }
                }
            }
        }
    )
}

function calcWeeklyStat(){
    let weeklyhrs = 0;
    let today = new Date();
    //the 13th, 14th... sunday falls on
    let startOfWeek = new Date(today);
    //get Date is like the 17th and getDay is 0 = sun, 1 = mon
    //subtracting them gives the 13th, when the sunday is
    startOfWeek.setDate(today.getDate() - today.getDay());
    //(hours, minutes, seconds, milliseconds)
    //doing this so it starts at Sunday 12 am
    startOfWeek.setHours(0, 0, 0, 0);
    for (let i = 0; i < progress.length; i++){
        let progressDate = new Date(progress[i].date);
        if (progressDate >= startOfWeek && progressDate <= today){
            weeklyhrs += progress[i].hours;
        }
    }
    weeklyOutput.textContent = "Coding Hours: " + weeklyhrs;
}
setScreen();
setProgress();
calcStreaks();
createCategoryChart();
createDayChart();
createLeetChart();
calcWeeklyStat();
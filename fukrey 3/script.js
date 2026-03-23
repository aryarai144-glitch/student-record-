let users = JSON.parse(localStorage.getItem("users")) || [];

let currentUser = null;
let students = [];
let attendance = {};
let monthlyData = [];

/* REGISTER */
function registerUser() {
    let u = username.value.trim();
    let p = password.value.trim();

    if (!u || !p) return alert("Fill all fields");

    if (users.find(x => x.username === u)) {
        return alert("Username already exists");
    }

    users.push({ username: u, password: p });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registered successfully. Now login.");
}

/* LOGIN */
function loginUser() {
    let u = username.value.trim();
    let p = password.value.trim();

    let user = users.find(x => x.username === u && x.password === p);
    if (!user) return alert("Invalid login");

    currentUser = u;

    students = JSON.parse(localStorage.getItem(u + "_students")) || [];
    attendance = JSON.parse(localStorage.getItem(u + "_attendance")) || {};

    authBox.style.display = "none";
    app.style.display = "block";

    loadStudents();
}

/* LOGOUT */
function logoutUser() {
    currentUser = null;
    students = [];
    attendance = {};
    monthlyData = [];

    document.getElementById("app").style.display = "none";
    document.getElementById("authBox").style.display = "block";

    username.value = "";
    password.value = "";
}

/* ADD STUDENT */
function addStudent() {
    let roll = rollNo.value.trim();
    let name = studentName.value.trim();

    if (!roll || !name) return alert("Fill all fields");

    if (students.find(s => s.roll === roll)) {
        return alert("Roll number must be unique");
    }

    students.push({ roll, name });

    localStorage.setItem(currentUser + "_students", JSON.stringify(students));

    rollNo.value = "";
    studentName.value = "";

    loadStudents();
}

/* LOAD STUDENTS */
function loadStudents() {
    studentList.innerHTML = "";

    students.forEach((s, i) => {
        studentList.innerHTML += `
        <label>
            <input type="checkbox" id="s${i}">
            ${s.roll} - ${s.name}
        </label>`;
    });
}

/* SAVE ATTENDANCE */
function saveAttendance() {
    let date = attendanceDate.value;
    if (!date) return alert("Select date");

    attendance[date] = {};

    students.forEach((s, i) => {
        attendance[date][s.roll] =
            document.getElementById("s" + i).checked ? "Present" : "Absent";
    });

    localStorage.setItem(currentUser + "_attendance", JSON.stringify(attendance));

    alert("Attendance saved");
}

/* SHOW ATTENDANCE */
function showAttendance() {
    let date = viewDate.value;

    if (!attendance[date]) {
        attendanceResult.innerHTML = "No data found";
        return;
    }

    let html = "<ul>";
    students.forEach(s => {
        html += `<li>${s.roll} - ${s.name} : ${attendance[date][s.roll]}</li>`;
    });
    html += "</ul>";

    attendanceResult.innerHTML = html;
}

/* WEEKLY */
function compileWeekly() {
    let weekVal = weekInput.value;
    if (!weekVal) return alert("Select week");

    let [year, week] = weekVal.split("-W");
    let dates = [];

    for (let d in attendance) {
        let dt = new Date(d);
        let first = new Date(dt.getFullYear(), 0, 1);
        let weekNum = Math.ceil((((dt - first) / 86400000) + first.getDay() + 1) / 7);

        if (weekNum == week && dt.getFullYear() == year) dates.push(d);
    }

    if (dates.length === 0) {
        weeklyResult.innerHTML = "No data found";
        return;
    }

    let html = "<table><tr><th>Roll</th><th>Name</th>";
    dates.forEach(d => html += `<th>${d}</th>`);
    html += "</tr>";

    students.forEach(s => {
        html += `<tr><td>${s.roll}</td><td>${s.name}</td>`;
        dates.forEach(d => html += `<td>${attendance[d][s.roll]}</td>`);
        html += "</tr>";
    });

    weeklyResult.innerHTML = html + "</table>";
}

/* MONTHLY */
function generateMonthly() {
    let monthVal = monthInput.value;
    if (!monthVal) return alert("Select month");

    monthlyData = [];

    let html = "<table><tr><th>Roll</th><th>Name</th><th>Total Present</th></tr>";

    students.forEach(s => {
        let count = 0;

        for (let d in attendance) {
            if (d.startsWith(monthVal) && attendance[d][s.roll] === "Present") {
                count++;
            }
        }

        monthlyData.push({
            roll: s.roll,
            name: s.name,
            present: count
        });

        html += `<tr>
            <td>${s.roll}</td>
            <td>${s.name}</td>
            <td>${count}</td>
        </tr>`;
    });

    monthlyResult.innerHTML = html + "</table>";
}

/* PDF DOWNLOAD */
function downloadPDF() {
    if (monthlyData.length === 0) {
        alert("Generate report first");
        return;
    }

    const { jsPDF } = window.jspdf;
    let pdf = new jsPDF();

    let y = 10;
    pdf.text("Monthly Attendance Report", 10, y);
    y += 10;

    monthlyData.forEach(s => {
        pdf.text(`${s.roll} - ${s.name} : ${s.present} days`, 10, y);
        y += 8;
    });

    pdf.save("Monthly_Report.pdf");
}
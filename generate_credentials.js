import fs from 'fs';

const firstNames = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Ayaan", "Krishna", "Ishaan", "Shaurya",
  "Atharv", "Ansh", "Aarush", "Dev", "Dhruv", "Rishabh", "Aryan", "Kabir", "Ritvik", "Aush",
  "Ananya", "Myra", "Saanvi", "Aadhya", "Diya", "Kashvi", "Anika", "Navya", "Riya", "Prisha",
  "Avni", "Kavya", "Snigda", "Aashna", "Megha", "Sneha", "Nidhi", "Pooja", "Divya", "Neha",
  "Rohan", "Surya", "Karthik", "Vivek", "Anil", "Sunil", "Rajesh", "Ramesh", "Manoj", "Pavan",
  "Varun", "Shreya", "Preethi", "Sanjay", "Ajith", "Vijay", "Vikram", "Aravind", "Arun", "Anand"
];

const lastNames = [
  "Kumar", "Sharma", "Singh", "Reddy", "Patel", "Gupta", "Rao", "Das", "Iyer", "Nair",
  "Pillai", "Menon", "Shetty", "Varma", "Joshi", "Kulkarni", "Desai", "Yadav", "Chauhan", "Bhat"
];

const years = [2022, 2023, 2024, 2025];
const branches = ['BCD', 'BCS', 'BCY', 'BEC'];
const studentsPerBranch = 125; // 125 * 4 branches = 500 per year

const credentials = [];
let csvContent = "FirstName,LastName,RollNo,Email,Password\n";

function getRandomName() {
  const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return { fName, lName };
}

years.forEach(year => {
  branches.forEach(branch => {
    for (let i = 1; i <= studentsPerBranch; i++) {
        const { fName, lName } = getRandomName();
        // pad to 4 digits
        const idString = i.toString().padStart(4, '0');
        const rollNo = `${year}${branch}${idString}`;
        
        // Email: firstname.lastnameXXXX@iiitkottayam.ac.in
        const email = `${fName.toLowerCase()}.${lName.toLowerCase()}${idString}@iiitkottayam.ac.in`;
        
        // Password format: First 4 letters of name + @ + full roll number
        // Note: fName might be less than 4 letters, though our list has >=3
        const passwordPrefix = fName.substring(0, 4).toLowerCase();
        const password = `${passwordPrefix}@${rollNo}`;
        
        credentials.push({
            firstName: fName,
            lastName: lName,
            rollNo: rollNo,
            email: email,
            password: password
        });
        
        csvContent += `${fName},${lName},${rollNo},${email},${password}\n`;
    }
  });
});

fs.writeFileSync('credentials.json', JSON.stringify(credentials, null, 2));
console.log("Generated credentials.json successfully.");

fs.writeFileSync('credentials.csv', csvContent);
console.log("Generated credentials.csv successfully.");

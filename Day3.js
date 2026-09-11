// const promiseOne=new Promise ((resolve,reject)=>{
//     console.log("Promise task 1");
//     // resolve("Promises passed by using resolve");
//     let msg=true;
//     // if(!msg==true){
//     //     console.log("message using promises failed");
//      if(msg==true){
//         console.log("message using promises failed");
//     }
//     else{
//         console.log("error........");      
//     }
//     setTimeout(()=>{
//         console.log(resolve());
//     },2000)
// });
// promiseOne.then((result)=>{
//     console.log(result);
// }).catch((error)=>{
//     console.log(error);

// })

// Async /Await

// console.log("1");
// async function test(){
//     console.log("2");
//     await console.log("3");
//     console.log("4");

// }
// test();
// console.log("5");
//Create promises that will print username and password using resolve and if username and password not found then it will call reject state and print ERROR.......
// new Promise((resolve, reject) => {
//     setTimeout(function () {
//         let err = false;

//         if (!err) {
//             resolve("Username: ABC, Password: 12233");
//         } else {
//             reject("ERROR... Data failed");
//         }
//     }, 1000);
// })
// .then((data) => {
//     console.log(data);
// })
// .catch((error) => {
//     console.log(error);
// });

// async function test() {
//     console.log("Message: 2");

//     const response = await fetch("./student.json");
//     const stdn = await response.json();

//     console.log("Message: 3");

//     return stdn;
// }


// test()
//     .then((data) => {
//         console.log(data);
//     })
//     .catch((error) => {
//         console.log("ERROR:", error);
//     });              //To study as it is incorrect
                    
//     const fs = require("fs");

// function getStudent() {
//     return new Promise((resolve, reject) => {
//         fs.readFile("./student.json", "utf-8", (err, data) => {
//             if (err) {
//                 reject(err);
//             } else {
//                 resolve(JSON.parse(data));
//             }
//         });
//     });
// }

// async function test() {
//     console.log("Message: 2");

//     const stdn = await getStudent();

//     console.log(stdn);
//     return stdn;
// }

// test().catch(err => console.log("ERROR:", err));

// const fs = require("fs").promises;

// async function readfile() {
//     try {
//         const data = await fs.readFile("example.txt", "utf8");
//         console.log(data);
//     } catch (error) {
//         console.log("Error:", error);
//     }
// }

// readfile();

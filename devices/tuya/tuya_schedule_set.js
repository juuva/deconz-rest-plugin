
// not working out - allway undefined response let days = Item.val.split("W");
let days = R.item('config/schedule').val.split("W");

let result = [];
for (let i = 0; i< days.length; i++) {
 if (days[i] != "") {
   let data = [0];
   let day = days[i].split("/");
   let transitionDefinitions = day[1].split("T");
   let count = 0;
     for (let t = 0; t< transitionDefinitions.length; t++) {
        if (transitionDefinitions[t] != "") {
            let transition = transitionDefinitions[t].split("|");
            let hhmm = transition[0].split(":");
            //minutes from midnight 2 bytes (should be swapped for big endian(?))
            data[2 + count * 2] = parseInt(60*parseInt(hhmm[0]) + parseInt(hhmm[1])).toString(16).padStart(4, "0");
            // high precision temperature 2 bytes
            data[3 + count * 2] = parseInt(transition[1]/10).toString(16).padStart(4, "0");
            count ++;
        }
     }
     // count is not necesary - it is on status reports?
//     data[0] = parseInt(count).toString(16).padStart(2,"0");
     data[0] = parseInt(day[0]).toString(16).padStart(2, "0");
     data[1] = "00"; // mode or some filler?
     result.push(String(data.join("").toUpperCase()));
  }
}
// return
result;

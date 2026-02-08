// scheduled day is in position 2
let dayIndex = 2;
let day = null;
try{
day = ZclFrame.at(dayIndex);
} catch (e) {
}

if (day == undefined || day <123 || day > 129) {
// wrong data point
throw new Error("wrong data point index");
}
// transition count is in position 6 (frame length on 5)
let frameDataIndex = 6;


// 1-10 transitions are allowed
let transitionCount = ZclFrame.at(frameDataIndex++);

let transitionDefinition = "";
for (let i=0;i<transitionCount;i++) {
let minutesFromMidnight = parseInt((ZclFrame.at(frameDataIndex++).toString(16) + ZclFrame.at(frameDataIndex++).toString(16)),16);
    let hours = Math.trunc(minutesFromMidnight/60);
    let minutes = minutesFromMidnight - 60 * hours;
    // high precision temperature, 2 bytes
    let setpoint = (parseInt(ZclFrame.at(frameDataIndex++))*256 + parseInt(ZclFrame.at(frameDataIndex++))) * 10;
    transitionDefinition += "T" + String(hours).padStart(2,"0") + ":" + String(minutes).padStart(2, "0") + "|" + String(setpoint).padStart(4,"0");
}
let dayMap = {
"123": /* monday */ 64,
"124": /* tuesday */ 32,
"125": /* wednesday */ 16,
"126": /* thursday */ 8,
"127": /* friday */ 4,
"128": /* saturday */ 2,
"129": /* sunday */ 1
};

let dayBitmap = dayMap[String(day)];

//combine with existing data
let schedules = [];
if (R.item('config/schedule').val != undefined) {
    schedules = R.item('config/schedule').val.split("W");
}
//console.log("existing schedules", schedules.length,  schedules);
    let match = false;
    let changed = false;

    for (let s = 0; s<schedules.length; s++) {
        // skip empty
        if (schedules[s] == "") continue;

        let parts = schedules[s].split("/");
        // should be 2 parts..
        //console.log("processing parts", parts);
        if (parseInt(parts[0]) & parseInt(dayBitmap)) {
            // matches day - transitions must match or bitmap must be changed
            if (parts[1] != transitionDefinition) {
                // remove from bitmask
                //console.log("Removing from schedule as no schedule matches");
                changed = true;
                let newBitmask = parseInt(parts[0]) - parseInt(dayBitmap);
                if (newBitmask > 0) {
                    schedules[s] = String(newBitmask).padStart(3,"0") + "/" + parts[1];
                } else {
                    //console.log("clearing schedule away as it's not used at all");
                    // clear schedules that do not exist anymore
                    schedules[s] = "";
                }
            } else {
                // found matching
                //console.log("Matching found - no need for changes");
                match = true;
                break;
            }
        } else if (parts[1] == transitionDefinition) {
            // matches schedule, must be added to part
            //console.log("Found matching adding to existing date mask");
            match = true;
            changed = true;
            schedules[s] = String(parseInt(parts[0]) + parseInt(dayBitmap)).padStart(3,"0") + "/" + parts[1];
        }
    }
    if (!match) {
        changed = true;
        //console.log("No matching found, adding new");
        schedules.push(String(dayBitmap).padStart(3,"0") + "/" + transitionDefinition);
    }

if (changed) {
    //console.log("changed", schedules);
    let newSchedules = ""
    for (let s= 0;s<schedules.length;s++) {
        // skip empty
        if (schedules[s] == "") continue;
        newSchedules += "W" + schedules[s];
    }

    R.item('config/schedule').val = newSchedules;
}


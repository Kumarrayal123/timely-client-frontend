import {react} from 'react';
import Prescription from "../Components/Prescription.jsx";
import Bill from "../Components/Bill.jsx";

function OpSettings (){
    return(
        <div>
            <h1>Settings</h1>
            <Prescription/>
            <Bill/>
        </div>
    )
}

export default OpSettings;
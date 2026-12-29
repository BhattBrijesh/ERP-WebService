import "./RecentActivityLog.css";
import filter from "../../assets/RecentActivity/filter.svg";
import school1 from "../../assets/RecentActivity/school1.svg";
import school2 from "../../assets/RecentActivity/school2.svg";
import school3 from "../../assets/RecentActivity/school3.svg";
import school4 from "../../assets/RecentActivity/school4.svg";

function RecentActivityLog() {
  return (
    <div className="recentActivityLog">
      <div className="recentActivityHeader">
        <div className="recentHeaderLeftContainer">
          <h3>Recent Activity Log</h3>
          <span>Live Updates</span>
        </div>
        <div className="recentHeaderRightContainer">
          <img src={filter} alt="" />
          <p>Filter Logs</p>
        </div>
      </div>

      <table className="recentActivityHeadings">
        <thead>
          <tr>
            <th>Activity</th>
            <th>Institution</th>
            <th>Action/Details</th>
            <th>Date & Time</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td data-label="Activity">New Registration</td>
            <td data-label="Institution">
              <span>
                <img src={school1} alt="" />
                Delhi Public School recent
              </span>
            </td>
            <td data-label="Details">
              KYC verified & sandbox environment initialized
            </td>
            <td data-label="Date & Time">05 Aug 2026, 10:42 AM</td>
            <td data-label="Status">Active</td>
          </tr>

          <tr>
            <td data-label="Activity">Settlement Processed</td>
            <td data-label="Institution">
              <span>
                <img src={school2} alt="" />
                Satluj Public School
              </span>
            </td>
            <td data-label="Details">
              Batch settlement ID #TXN-90214 completed
            </td>
            <td data-label="Date & Time">05 Aug 2026, 09:15 AM</td>
            <td data-label="Status">Settled</td>
          </tr>

          <tr>
            <td data-label="Activity">Suspension Triggered</td>
            <td data-label="Institution">
              <span>
                <img src={school3} alt="" />
                Ryan International
              </span>
            </td>
            <td data-label="Details">
              Suspended due to sudden spike in refund requests
            </td>
            <td data-label="Date & Time">05 Aug 2026, 08:30 AM</td>
            <td data-label="Status">Alert</td>
          </tr>

          <tr>
            <td data-label="Activity">Fee Update Requested</td>
            <td data-label="Institution">
              <span>
                <img src={school4} alt="" />
                DAV College
              </span>
            </td>
            <td data-label="Details">
              Convenience fee alteration requested - Pending Approval
            </td>
            <td data-label="Date & Time">05 Aug 2026, 08:30 AM</td>
            <td data-label="Status">Pending</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default RecentActivityLog;

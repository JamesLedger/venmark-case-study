import { Premises } from "./types";
import { riskOverall } from "./risk";

const risk = (likelihood: number, severity: number) => ({
  likelihood,
  severity,
  overall: riskOverall(likelihood, severity),
});

export const SEED_PREMISES: Premises[] = [
  {
    id: "seed-mcl",
    name: "Manchester Central Library",
    address: "St. Peter's Square\nManchester\nM2 5PD",
    use: "Public library (Grade II* listed)",
    responsible_person: "Manchester City Council — Facilities Team",
    details: {
      property_description:
        "Grade II* listed circular classical-revival library completed in 1934 and refurbished 2010–2014. Steel frame with Portland stone cladding over four principal floors and a basement, topped by the Great Hall reading room beneath a 23 m dome. Mixed public and staff-only zones; archive stacks occupy the basement.",
      client_name: "Manchester City Council",
      client_address: "Town Hall Extension, Lloyd Street, Manchester, M60 2LA",
      contact_name: "Linda Ashworth",
      contact_telephone: "0161 234 1983",
      categories_of_persons:
        "Library members and visitors, staff, contractors, occasional event attendees",
      approximate_sleeping_numbers: "None — no overnight occupancy",
      special_consideration_groups:
        "Wheelchair users and those with restricted mobility; school groups during term time",
      fire_response_policy: "Simultaneous evacuation",
      assembly_point: "St. Peter's Square, adjacent to the Midland Hotel frontage",
      fire_loss_experience: "No reportable fire losses in the last 10 years.",
    },
    header_image: {
      id: "seed-mcl-header",
      file_name: "central-library.jpg",
      data_url: "/central-library.jpg",
    },
    jobs: [
      {
        id: "seed-mcl-fire",
        type: "fire",
        assessment_date: "2026-02-12",
        assessor_name: "James Ledger",
        details: {
          date_of_report_completion: "14/02/2026",
          date_of_qa: "17/02/2026",
          date_of_issue: "19/02/2026",
          review_date: "12/02/2027",
          qa_name: "R. Singh",
          report_validated_by: "R. Singh",
          report_company: "Venmark Fire Safety Consulting",
        },
        measures: [
          {
            id: "seed-mcl-fire-m1",
            ref: "M-1.1",
            description:
              "Category L3 fire detection and alarm system covering all escape routes and adjoining rooms. Addressable panel located in the main entrance foyer with a repeater at the security desk.",
            photos: [],
          },
          {
            id: "seed-mcl-fire-m2",
            ref: "M-2.1",
            description:
              "Maintained emergency lighting throughout circulation spaces, stair cores and the Great Hall, with 3-hour duration luminaires.",
            photos: [],
          },
          {
            id: "seed-mcl-fire-m3",
            ref: "M-3.1",
            description:
              "Two protected staircases providing means of escape to final exits onto St. Peter's Square and Mount Street. Both are naturally ventilated and fitted with FD30S fire doors.",
            photos: [],
          },
          {
            id: "seed-mcl-fire-m4",
            ref: "M-4.1",
            description:
              "Mix of CO2 and foam spray fire extinguishers provided at exits and in plant areas, last service sticker dated November 2025.",
            photos: [],
          },
        ],
        findings: [
          {
            id: "H-1.1",
            category: "Means of Escape",
            location: "Basement archive corridor",
            hazard_description:
              "Storage boxes and a wheeled trolley partially obstructing the escape route width (~650 mm clear at the narrowest point).",
            persons_affected: "Archive staff and contractors working in the basement.",
            existing_controls:
              "Housekeeping policy; monthly walk-round by facilities team.",
            current_risk: risk(4, 4),
            recommendations:
              "Remove stored items from the escape route and designate a separate storage bay. Re-brief archive staff on keeping escape routes clear to 1050 mm.",
            residual_risk: risk(2, 3),
          },
          {
            id: "H-2.1",
            category: "Fire Detection and Warning Systems",
            location: "Great Hall (ground floor)",
            hazard_description:
              "One smoke detector head covered with a protective plastic bag left over from recent maintenance work.",
            persons_affected: "All occupants of the Great Hall at the time of a fire event.",
            existing_controls: "Daily opening checks by the duty manager.",
            current_risk: risk(3, 4),
            recommendations:
              "Remove the protective covering immediately and test the detector head. Add a 'covered detectors' item to the contractor sign-off checklist.",
            residual_risk: risk(1, 3),
          },
          {
            id: "H-3.1",
            category: "Structural Fire Protection",
            location: "First-floor staff corridor",
            hazard_description:
              "FD30S fire door to the IT room is being held open with a wooden wedge, defeating the self-closer.",
            persons_affected: "Staff on the first floor; adjoining archive areas.",
            existing_controls: "None — the wedge defeats the self-closer.",
            current_risk: risk(4, 4),
            recommendations:
              "Remove the wedge. Fit a magnetic hold-open device linked to the fire alarm system if the door is habitually propped open for operational reasons.",
            residual_risk: risk(2, 3),
          },
          {
            id: "H-4.1",
            category: "Signs and Notices",
            location: "Second-floor reading room",
            hazard_description:
              "Emergency exit signage at the east stairwell is obscured by temporary exhibition banners.",
            persons_affected: "Visitors unfamiliar with the building.",
            existing_controls: "Exit signs are present but partially blocked.",
            current_risk: risk(3, 3),
            recommendations:
              "Relocate the banners so that running-man signage is visible from all points within the room.",
            residual_risk: risk(1, 2),
          },
        ],
        actions_taken: [
          {
            id: "seed-mcl-fire-a1",
            date: "13/02/2026",
            finding_ref: "A-1",
            action:
              "Wooden wedge on the first-floor IT room fire door (addresses H-3.1) was removed on the day of the assessment and a temporary notice posted reminding staff not to prop the door open. Facilities has raised a works order for a magnetic hold-open device.",
            by_whom: "Duty Facilities Officer",
            further_actions:
              "Install magnetic hold-open device linked to the fire alarm system. Verify on next monthly inspection.",
            date_due: "13/03/2026",
          },
          {
            id: "seed-mcl-fire-a2",
            date: "14/02/2026",
            finding_ref: "A-2",
            action:
              "Protective bag left over the Great Hall smoke detector head (addresses H-2.1) was removed and the detector tested successfully via the alarm panel.",
            by_whom: "Maintenance contractor",
            further_actions:
              "Add a 'covered detectors' line item to the contractor sign-off sheet.",
            date_due: "28/02/2026",
          },
        ],
        summary:
          "Manchester Central Library presents a generally well-managed fire safety posture, supported by an addressable L3 detection system, protected stair cores, and regularly serviced extinguishers. Housekeeping standards are the principal weakness: obstructions in the basement archive corridor and a wedged fire door on the first floor materially reduce the integrity of the escape strategy and are rated medium-to-high risk. Signage obstruction in the second-floor reading room and a covered detector in the Great Hall further indicate that operational discipline needs reinforcing around events and contractor works. Two immediate remediations have already been completed and are logged against the relevant findings; the remaining items should be closed out within one month. Overall risk is assessed as MEDIUM, reducing to LOW once the recommendations are actioned.",
        workflow_status: "in_review",
      },
      {
        id: "seed-mcl-asbestos",
        type: "asbestos",
        assessment_date: "2026-03-05",
        assessor_name: "James Ledger",
        details: {
          date_of_report_completion: "06/03/2026",
          date_of_qa: "09/03/2026",
          date_of_issue: "11/03/2026",
          review_date: "05/03/2027",
          qa_name: "R. Singh",
          report_validated_by: "R. Singh",
          report_company: "Venmark Asbestos Consulting",
        },
        measures: [
          {
            id: "seed-mcl-asb-m1",
            ref: "M-1.1",
            description:
              "Asbestos register (version 6.3) held at the main security desk and mirrored electronically; last revision dated January 2026.",
            photos: [],
          },
          {
            id: "seed-mcl-asb-m2",
            ref: "M-2.1",
            description:
              "Asbestos warning labels fixed to the basement plant room access hatches and the boiler flue riser door.",
            photos: [],
          },
          {
            id: "seed-mcl-asb-m3",
            ref: "M-3.1",
            description:
              "Permit-to-work system in place for any intrusive works in pre-2000 fabric; contractors are briefed from the register before work orders are issued.",
            photos: [],
          },
        ],
        findings: [
          {
            id: "H-1.1",
            category: "Asbestos Insulating Board (AIB)",
            location: "Basement plant room — ceiling panels",
            hazard_description:
              "Suspected AIB ceiling panels (approx. 12 m²) above the low-pressure hot water plant. Panels appear intact but show minor impact damage at two locations where services have been added.",
            persons_affected:
              "Maintenance and plant contractors working on the LPHW system.",
            existing_controls:
              "Plant room is locked with keyed access; warning label on hatch.",
            current_risk: risk(3, 5),
            recommendations:
              "Encapsulate the damaged edges under a controlled management plan. Re-inspect condition at 6-monthly intervals. Record in the register with material and priority assessment scores.",
            residual_risk: risk(2, 3),
          },
          {
            id: "H-2.1",
            category: "Textured Coatings",
            location: "Admin office corridor (second floor), original plasterwork",
            hazard_description:
              "Textured decorative ceiling coating, presumed to contain chrysotile given the 1970s redecoration date. Coating is intact and sealed beneath several layers of emulsion paint.",
            persons_affected:
              "Staff carrying out over-painting; contractors drilling into the ceiling.",
            existing_controls:
              "Noted in register; no active degradation observed.",
            current_risk: risk(2, 4),
            recommendations:
              "Manage in situ. Brief contractors via the permit-to-work system before any drilling or fixing into the ceiling. Re-inspect annually.",
            residual_risk: risk(1, 3),
          },
          {
            id: "H-3.1",
            category: "Floor Tiles & Sheeting",
            location: "Mount Street extension — ground-floor staff kitchenette",
            hazard_description:
              "Dark brown 9-inch thermoplastic floor tiles, presumed to contain chrysotile, bedded in suspected bitumen adhesive. One corner tile is lifting at the doorway threshold.",
            persons_affected: "Staff; cleaning contractors.",
            existing_controls: "None specific.",
            current_risk: risk(3, 4),
            recommendations:
              "Re-adhere or encapsulate the lifting tile under controlled conditions by a licensed contractor. Update the register with a material and priority assessment score.",
            residual_risk: risk(1, 3),
          },
        ],
        actions_taken: [
          {
            id: "seed-mcl-asb-a1",
            date: "06/03/2026",
            finding_ref: "A-1",
            action:
              "Asbestos register was updated to include the suspected AIB panels in the basement plant room (addresses H-1.1) with a material assessment score of 9 and a priority assessment score of 6.",
            by_whom: "Responsible Person (facilities)",
            further_actions:
              "Commission encapsulation of damaged edges by an HSE-licensed contractor and re-inspect condition at six months.",
            date_due: "05/09/2026",
          },
        ],
        summary:
          "Manchester Central Library's asbestos management arrangements meet the expectations of Regulation 4 of the Control of Asbestos Regulations 2012, supported by a maintained register, a permit-to-work system, and appropriate signage at known risk locations. Three presumed ACMs were identified during this management survey: AIB ceiling panels in the basement plant room (with minor impact damage), a textured ceiling coating in the second-floor admin corridor, and 9-inch thermoplastic floor tiles in the Mount Street staff kitchenette. All materials are currently in stable condition, with the exception of two localised areas of damage on the AIB panels and one lifting floor tile, both of which require managed remediation. Immediate action has been taken to update the register. Overall, the building may continue in use under a managed condition while the recommended works are scheduled; no high-risk release is considered likely provided the existing controls are maintained.",
        workflow_status: "in_review",
      },
    ],
  },
];

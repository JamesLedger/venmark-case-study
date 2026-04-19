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
      assembly_point:
        "St. Peter's Square, adjacent to the Midland Hotel frontage",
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
            persons_affected:
              "Archive staff and contractors working in the basement.",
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
            persons_affected:
              "All occupants of the Great Hall at the time of a fire event.",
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
            persons_affected:
              "Staff on the first floor; adjoining archive areas.",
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
            location:
              "Admin office corridor (second floor), original plasterwork",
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
  {
    id: "seed-mth",
    name: "Manchester Town Hall",
    address: "Albert Square\nManchester\nM60 2LA",
    use: "Civic offices and public events venue (Grade I listed)",
    responsible_person: "Manchester City Council — Town Hall Operations",
    details: {
      property_description:
        "Grade I listed Victorian Gothic revival civic building by Alfred Waterhouse, completed 1877 and reopened in 2025 following the Our Town Hall refurbishment. Load-bearing sandstone masonry with timber-framed pitched roofs, clock tower rising to 85 m, and a central Great Hall. Accommodates council chambers, ceremonial rooms, public reception, and back-of-house offices across four principal floors and two basements.",
      client_name: "Manchester City Council",
      client_address: "Town Hall Extension, Lloyd Street, Manchester, M60 2LA",
      contact_name: "Daniel Okafor",
      contact_telephone: "0161 234 3000",
      categories_of_persons:
        "Council staff, civic visitors, wedding and event guests, tour parties, contractors",
      approximate_sleeping_numbers: "None — no overnight occupancy",
      special_consideration_groups:
        "Wheelchair users and those with restricted mobility; children on guided tours; visiting dignitaries with security escorts",
      fire_response_policy:
        "Simultaneous evacuation, phased from the Great Hall during events",
      assembly_point:
        "Albert Square, north-west corner opposite the Albert Memorial",
      fire_loss_experience:
        "Minor kitchen fire during 2019 refurbishment prep (extinguished by staff, no damage). No reportable losses since reopening.",
    },
    header_image: {
      id: "seed-mth-header",
      file_name: "manchester-town-hall.jpg",
      data_url: "/manchester-town-hall.jpg",
    },
    jobs: [
      {
        id: "seed-mth-fire",
        type: "fire",
        assessment_date: "2026-01-22",
        assessor_name: "James Ledger",
        details: {
          date_of_report_completion: "24/01/2026",
          date_of_qa: "27/01/2026",
          date_of_issue: "29/01/2026",
          review_date: "22/01/2027",
          qa_name: "R. Singh",
          report_validated_by: "R. Singh",
          report_company: "Venmark Fire Safety Consulting",
        },
        measures: [
          {
            id: "seed-mth-fire-m1",
            ref: "M-1.1",
            description:
              "Category L1 addressable fire detection and alarm system installed as part of the 2025 refurbishment, covering all rooms and voids. Main panel in the security lodge, repeaters at the Albert Square and Lloyd Street entrances.",
            photos: [],
          },
          {
            id: "seed-mth-fire-m2",
            ref: "M-2.1",
            description:
              "Sprinkler protection to the back-of-house plant areas, kitchens, and basement archives, commissioned 2024 and maintained under a quarterly service contract.",
            photos: [],
          },
          {
            id: "seed-mth-fire-m3",
            ref: "M-3.1",
            description:
              "Three protected stair cores providing means of escape to final exits onto Albert Square, Lloyd Street, and Princess Street. All risers upgraded with FD60S doors and intumescent seals during the refurbishment.",
            photos: [],
          },
          {
            id: "seed-mth-fire-m4",
            ref: "M-4.1",
            description:
              "Photoluminescent wayfinding signage throughout circulation spaces, supported by maintained 3-hour emergency lighting on dedicated circuits.",
            photos: [],
          },
        ],
        findings: [
          {
            id: "H-1.1",
            category: "Management of Fire Safety",
            location: "Great Hall — event operations",
            hazard_description:
              "Variable event capacity (up to 800 standing) with no documented evacuation steward plan specific to the Great Hall once seated configurations exceed 300.",
            persons_affected:
              "Event guests and staff during ceremonies, weddings and banquets.",
            existing_controls:
              "General fire safety policy; building-wide stewards during working hours.",
            current_risk: risk(3, 4),
            recommendations:
              "Produce a Great Hall event pack covering steward ratios, pre-event briefings, and configuration-specific evacuation routes. Reference in every event risk assessment.",
            residual_risk: risk(1, 3),
          },
          {
            id: "H-2.1",
            category: "Housekeeping and Maintenance",
            location: "North basement — commissioning equipment store",
            hazard_description:
              "Contractor materials (cardboard packaging, unused insulation rolls, timber offcuts) stored against a boiler room wall. Estimated fire load approximately 400 MJ/m².",
            persons_affected:
              "Maintenance staff; anyone in adjacent archive rooms.",
            existing_controls:
              "Door to the space is kept closed; fire-rated construction to adjacent rooms.",
            current_risk: risk(3, 4),
            recommendations:
              "Clear the combustible materials. Re-issue the post-handover housekeeping SOP to contractors and include in their induction.",
            residual_risk: risk(1, 3),
          },
          {
            id: "H-3.1",
            category: "Fire Fighting Equipment",
            location: "Second-floor members' corridor",
            hazard_description:
              "CO2 extinguisher adjacent to the committee room has a missing tamper seal and its last-service sticker dated October 2024.",
            persons_affected: "Staff and members attending committee meetings.",
            existing_controls: "Extinguisher physically present and mounted.",
            current_risk: risk(2, 3),
            recommendations:
              "Commission a full inspection and annual service of all extinguishers. Update the maintenance log and reinstate tamper seals.",
            residual_risk: risk(1, 2),
          },
          {
            id: "H-4.1",
            category: "Means of Escape",
            location: "Clock tower access stair",
            hazard_description:
              "Escape from the clock tower public viewing platform relies on a single narrow winder stair with no secondary route. Current tour groups up to 12 people.",
            persons_affected:
              "Tour guests and guides on the clock tower viewing platform.",
            existing_controls:
              "Group-size cap; radio contact between guide and security lodge; regular tour staff training.",
            current_risk: risk(2, 4),
            recommendations:
              "Reduce tour group size to 8 guests plus one guide and add a mid-stair refuge signage review. Consider installing a smoke detector on the platform linked to the main panel.",
            residual_risk: risk(1, 3),
          },
        ],
        actions_taken: [
          {
            id: "seed-mth-fire-a1",
            date: "23/01/2026",
            finding_ref: "A-1",
            action:
              "Combustible contractor materials in the north basement store (addresses H-2.1) were removed to an external skip within 24 hours of the assessment, and the store rechecked clear by the duty facilities officer.",
            by_whom: "Duty Facilities Officer",
            further_actions:
              "Reissue the post-handover housekeeping SOP and cover it in the next monthly contractor briefing.",
            date_due: "20/02/2026",
          },
        ],
        summary:
          "Manchester Town Hall's fire safety provisions benefit significantly from the 2025 refurbishment, which delivered a Category L1 addressable detection system, sprinkler coverage to high-risk back-of-house areas, three fully upgraded protected stair cores and photoluminescent wayfinding throughout. At the time of this first post-reopening assessment, the residual risks relate largely to management and commissioning-era housekeeping rather than physical fire precautions. Event operations in the Great Hall require a configuration-specific steward plan, and commissioning materials need clearing from the north basement. A single extinguisher has lapsed beyond its service window, and escape arrangements for the clock tower tours warrant a modest group-size reduction. One item has already been remediated. Overall risk is assessed as MEDIUM, reducing to LOW once the remaining recommendations are in place.",
        workflow_status: "in_progress",
      },
      {
        id: "seed-mth-asbestos",
        type: "asbestos",
        assessment_date: "2026-02-26",
        assessor_name: "James Ledger",
        details: {
          date_of_report_completion: "28/02/2026",
          date_of_qa: "03/03/2026",
          date_of_issue: "05/03/2026",
          review_date: "26/02/2027",
          qa_name: "R. Singh",
          report_validated_by: "R. Singh",
          report_company: "Venmark Asbestos Consulting",
        },
        measures: [
          {
            id: "seed-mth-asb-m1",
            ref: "M-1.1",
            description:
              "Post-refurbishment asbestos register (version 1.2) issued at handover in 2025 and maintained at the security lodge. All known ACMs were removed during the works; register now records presumed ACMs in untouched fabric only.",
            photos: [],
          },
          {
            id: "seed-mth-asb-m2",
            ref: "M-2.1",
            description:
              "Asbestos management plan approved by the Responsible Person, including a permit-to-work gate for any drilling, cutting or fixing into pre-1999 fabric.",
            photos: [],
          },
          {
            id: "seed-mth-asb-m3",
            ref: "M-3.1",
            description:
              "Warning labels to the two clock tower maintenance hatches and the sub-basement riser access doors, inspected quarterly by the facilities team.",
            photos: [],
          },
        ],
        findings: [
          {
            id: "H-1.1",
            category: "Thermal Insulation (Lagging)",
            location: "Sub-basement north-east riser — legacy pipework",
            hazard_description:
              "Approximately 3 linear metres of hessian-wrapped pipe lagging to a redundant steam pipe, presumed to contain amosite. Sealed and intact, but within 500 mm of a working electrical isolator.",
            persons_affected:
              "Electrical and mechanical contractors working in the riser.",
            existing_controls:
              "Riser door labelled; keyed access only; permit-to-work required.",
            current_risk: risk(2, 5),
            recommendations:
              "Commission licensed removal of the redundant lagging and cap the pipe. Update the register and asbestos management plan on completion.",
            residual_risk: risk(1, 2),
          },
          {
            id: "H-2.1",
            category: "Asbestos Cement",
            location: "External plant yard (Lloyd Street side) — disused flue",
            hazard_description:
              "Original asbestos-cement flue stack, approximately 4 m tall and physically disused since the boiler upgrade. Surface weathering observed on the south-facing elevation; no visible delamination.",
            persons_affected:
              "Grounds staff and contractors accessing the plant yard.",
            existing_controls: "Plant yard secured; labelled at base of stack.",
            current_risk: risk(2, 3),
            recommendations:
              "Remove the redundant flue under HSE-licensed conditions as part of the next planned external works package. Until then, continue inspecting for signs of physical damage at quarterly intervals.",
            residual_risk: risk(1, 2),
          },
          {
            id: "H-3.1",
            category: "Management of Asbestos",
            location: "Facilities management — contractor induction process",
            hazard_description:
              "Induction checklist issued to new contractors does not include explicit sign-off that the asbestos register has been reviewed. Verbal briefing currently relied upon.",
            persons_affected:
              "All contractors working in the building post-handover.",
            existing_controls:
              "Permit-to-work system; register available at security lodge.",
            current_risk: risk(3, 3),
            recommendations:
              "Amend the contractor induction checklist to include a signed acknowledgement that the asbestos register has been reviewed prior to any works commencing.",
            residual_risk: risk(1, 2),
          },
        ],
        actions_taken: [],
        summary:
          "Manchester Town Hall's asbestos management arrangements are materially strengthened by the 2025 refurbishment, during which the substantial majority of known ACMs were removed under licensed conditions. The asbestos register, management plan and labelling are all in place and meet the expectations of Regulation 4 of the Control of Asbestos Regulations 2012. Two presumed ACMs remain in untouched fabric — hessian-wrapped pipe lagging in the north-east sub-basement riser and a disused external asbestos-cement flue — both of which are stable, labelled, and managed under permit-to-work. A procedural gap has been identified in the contractor induction process and should be closed quickly. Overall risk is assessed as LOW-to-MEDIUM and will reduce to LOW once the pipe lagging has been removed and the external flue is addressed in the next works package.",
        workflow_status: "upcoming",
      },
    ],
  },
];

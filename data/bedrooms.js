// Bedroom facts for both houses. This is the only file to edit.
//
// After a change, regenerate the pages:
//
//   node tools/render-bedrooms.mjs
//
// That rewrites the marked blocks in red-barn-ranch.html and
// mountain-retreat.html. Do not hand-edit those blocks; the next run
// replaces them. /data/* is not served on the site.
//
// A photo goes on a room only when that file is clearly of that room.
// Leave image: null otherwise. The gallery elsewhere on the page can
// keep a photo that is not yet tied to a number.
//
// Mountain Retreat: beds and bath are blank until a floor plan arrives.
// Fill them from that drawing. Do not guess, and do not copy the Sleeping
// board on mountain-retreat.html into these cards. That board is older
// published copy and is not generated from this file.
//
// To show a Mountain Retreat floor plan, set floorPlan to an object:
//   { src, srcset, sizes, width, height, alt, href, caption }
// href is the file the "Open it larger" link uses. srcset and sizes
// are optional.

export const houses = {
  "red-barn-ranch": {
    // Guest floor plan, December 2026 (main house, bedrooms 1–6).
    // The seventh bedroom is not on this drawing and is not a card here.
    floorPlan: {
      src: "/images/rbr-floorplan-1600.png",
      srcset: "/images/rbr-floorplan-1600.png 1600w, /images/rbr-floorplan-2800.png 2800w",
      sizes: "(min-width: 78rem) 68rem, 100vw",
      width: 2800,
      height: 1366,
      href: "/images/rbr-floorplan-2800.png",
      alt: "Floor plan titled Red Barn Ranch Floorplan, 17054 Handlebar Rd, Ramona, CA. It shows the kitchen, pantry, dining room, living room, front door, the primary bedroom with a king bed, an en suite bath and a walk-in closet, bedrooms 2, 3 and 4 with queen beds, a half bath, a hall bathroom, bedroom 5 with a queen bed and a queen sofa bed, a Jack and Jill bath, and bedroom 6 with two full beds and a single sofa bed.",
      caption: "Main house floor plan, bedrooms 1 through 6. The seventh bedroom is its own private space, separate from this hall."
    },
    hallBaths: {
      label: "Along the hall",
      value: "Half bath and a full bathroom",
      note: "A half bath and a full bathroom are on this same hallway."
    },
    rooms: [
      {
        n: 1,
        name: "Primary bedroom",
        boardLabel: "Primary",
        beds: "King bed",
        // Soaking tub and walk-in shower are the primary bath already on the
        // page (rbr-primary-tub.jpg, rbr-primary-shower.jpg).
        bath: "En suite bath with a soaking tub and a walk-in shower",
        also: ["Walk-in closet"],
        lead: true,
        image: {
          src: "/images/rbr-primary-bedroom.jpg",
          width: 1600,
          height: 1067,
          alt: "The Primary bedroom: a king bed with a carved armoire, a tall mirror and two velvet chairs by the window."
        }
      },
      {
        n: 2,
        name: "",
        boardLabel: "",
        beds: "Queen bed",
        bath: "",
        also: [],
        image: null
      },
      {
        n: 3,
        name: "",
        boardLabel: "",
        beds: "Queen bed",
        bath: "",
        also: [],
        image: null
      },
      {
        n: 4,
        name: "",
        boardLabel: "",
        beds: "Queen bed",
        bath: "",
        also: [],
        image: null
      },
      {
        n: 5,
        name: "",
        boardLabel: "",
        beds: "Queen bed and a queen sofa bed",
        bath: "Jack and Jill bath",
        also: [],
        image: null
      },
      {
        n: 6,
        name: "",
        boardLabel: "",
        beds: "Two full beds and a single sofa bed",
        bath: "",
        also: [],
        image: null
      }
    ]
  },

  "mountain-retreat": {
    floorPlan: null,
    hallBaths: null,
    // beds: "" and bath: "" are intentional.
    rooms: [
      { n: 1, name: "", boardLabel: "", beds: "", bath: "", also: [], image: null },
      { n: 2, name: "", boardLabel: "", beds: "", bath: "", also: [], image: null },
      { n: 3, name: "", boardLabel: "", beds: "", bath: "", also: [], image: null },
      { n: 4, name: "", boardLabel: "", beds: "", bath: "", also: [], image: null }
    ]
  }
};

export type Clinic = {
  id: string; name: string; specialty: string; area: string; distance: string;
  fee: number; rating: number; nextSlot: string; slots: string[]; doctor: string;
};

export const clinics: Clinic[] = [
  { id:'SV101', name:'Greenleaf Family Clinic', specialty:'General Physician', area:'Tambaram, Chennai', distance:'1.2 km', fee:300, rating:4.8, nextSlot:'10:00 AM', slots:['10:00 AM','11:30 AM','04:00 PM'], doctor:'Dr. Meera Krishnan' },
  { id:'SV102', name:'CarePoint Medical Centre', specialty:'General Physician', area:'Chromepet, Chennai', distance:'2.8 km', fee:250, rating:4.6, nextSlot:'11:00 AM', slots:['11:00 AM','01:00 PM','05:30 PM'], doctor:'Dr. Arjun Kumar' },
  { id:'SV103', name:'Sunrise Multispeciality Clinic', specialty:'Family Medicine', area:'Pallavaram, Chennai', distance:'3.5 km', fee:400, rating:4.7, nextSlot:'09:30 AM', slots:['09:30 AM','12:30 PM','06:00 PM'], doctor:'Dr. Nandhini Raj' },
];

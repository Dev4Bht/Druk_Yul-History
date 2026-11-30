/**
 * The narrative of each era. Every sentence restates what the linked draft records say (and no more):
 * traditions are told as tradition, disputed or unverified details are named, and gaps are stated plainly.
 * This is prose over DRAFT records — it needs historian review before it is treated as the project's settled account.
 */
export interface Beat { slug: string; text: string }
export interface EraStory { lede: string; beats: Beat[]; unknown: string }
export const STORY: Record<string, EraStory> = {
  I: {
    lede: "Before anything was written down, there were the valleys, the rivers and the high passes — and people who lived among them. What they believed and how they lived is a question for archaeology and oral memory.",
    beats: [],
    unknown: "This chapter has no records yet. We have chosen to leave it open rather than fill it with guesses. It needs archaeologists’ and Bhutanese elders’ testimony, properly sourced.",
  },
  II: {
    lede: "The earliest stories of Bhutan are told by tradition, not by documents. They were written down long after the events they describe, and so they are told here as stories people have carried — not as settled fact.",
    beats: [
      { slug: "songtsen-gampo-temples", text: "Bhutanese and Tibetan religious histories say that the seventh-century Tibetan ruler Songtsen Gampo founded two temples in these valleys: Kyichu Lhakhang in Paro and Jambay Lhakhang in Bumthang. The accounts were recorded long after the period, and scholars discuss how far such attributions reflect early history." },
      { slug: "padmasambhava-bumthang", text: "Tradition then places Padmasambhava in Bumthang, and links the meditation of Paro Taktsang with him. These accounts belong to Buddhist hagiography and treasure literature; they are kept here as religious tradition, not as independently documented events." },
    ],
    unknown: "Nothing in this chapter is independently documented. The archaeology of these temples and the dating of the traditions still need specialist review.",
  },
  III: {
    lede: "Through the centuries that follow, the written story still comes mostly from religious histories — the lives of lamas and the lineages they founded.",
    beats: [
      { slug: "phajo-drugom-zhigpo-13th-century", text: "By the conventional dating, in the thirteenth century the lama Phajo Drugom Zhigpo travelled from Tibet to the Paro and Thimphu valleys and founded lineages there. Accounts differ on the exact years, so only the century is given." },
      { slug: "pema-lingpa-1450-1521", text: "Later comes Pema Lingpa, the treasure-revealer from Bumthang, remembered for revealing religious teachings; his lineages remain important in central and eastern Bhutan. The years 1450–1521 come from traditional biographies and should be checked against specialist scholarship." },
    ],
    unknown: "Between these figures there are centuries we have not yet researched: how people lived, who ruled the valleys, and how the schools competed. Those gaps are real, and we do not paper over them.",
  },
  IV: {
    lede: "In the seventeenth century the story changes character. Buildings with dates appear, and a single religious and political authority takes shape.",
    beats: [
      { slug: "zhabdrung-arrival-1616", text: "After leaving Tibet, Zhabdrung Ngawang Namgyal settled in western Bhutan in 1616, building on the Drukpa Kagyu presence already there. Over the following decades he consolidated religious and political authority, built dzongs and set up a dual system of governance." },
      { slug: "simtokha-dzong-1629", text: "Simtokha Dzong is commonly dated to 1629 and described as the first dzong he built in Bhutan. An editor still needs to re-check that dating against primary sources." },
      { slug: "punakha-dzong-1637", text: "Punakha Dzong followed under Zhabdrung, with sources commonly giving 1637 or 1637–38; the exact date varies, so it is recorded as approximate. It became a major centre of religious and political life." },
    ],
    unknown: "We have not yet recorded the details of the unification itself — the conflicts, the other dzongs, and how the dual system worked day to day.",
  },
  V: {
    lede: "Zhabdrung’s state outlived him. Over the next centuries it governed itself, and then met a new power at its southern edge.",
    beats: [
      { slug: "zhabdrung-retreat-1651", text: "Bhutanese tradition holds that Zhabdrung entered retreat in 1651 and that his death was not announced publicly for many years, while the administration carried on through the dual system. How long the concealment lasted, and its details, differ between sources." },
      { slug: "bogle-mission-1774", text: "In 1774 an East India Company mission under George Bogle travelled through Bhutan to Tibet, after a peace agreement that ended conflict over Cooch Behar. It is among the earliest documented contacts between Bhutan and British India — but it is recorded in British accounts, and Bhutanese-side sources are still needed to balance them." },
      { slug: "duar-war-1864", text: "Tension over the Duars region and diplomatic relations led to British military action in 1864–65." },
      { slug: "treaty-sinchula-1865", text: "The war ended with the Treaty of Sinchula in November 1865. Bhutan ceded the Duar territories and received an annual allowance from the British. Historians differ on how fair the terms were." },
    ],
    unknown: "The long years between 1651 and 1864 — the Druk Desis, the Penlops and the rise of Trongsa — are not yet recorded here.",
  },
  VI: {
    lede: "The twentieth century opens with a new kind of ruler, and Bhutan, step by step, opens to the world on its own terms.",
    beats: [
      { slug: "monarchy-established-1907", text: "On 17 December 1907 a gathering of clergy, officials and people’s representatives installed Ugyen Wangchuck, then Trongsa Penlop, as hereditary monarch — ending the era of rule by successive Druk Desis." },
      { slug: "treaty-punakha-1910", text: "In January 1910 the Treaty of Punakha revised the Treaty of Sinchula: the subsidy was increased, and Britain committed not to interfere in Bhutan’s internal administration while guiding its external relations." },
      { slug: "india-bhutan-treaty-1949", text: "In August 1949 a treaty replaced the earlier arrangements with British India. A revised treaty followed much later, in 2007." },
      { slug: "third-king-accession-1952", text: "In 1952 Jigme Dorji Wangchuck became the Third King, widely associated with the early modernisation of Bhutan. The exact day is not yet verified here." },
      { slug: "national-assembly-1953", text: "The next year, 1953, the Third King created the National Assembly, a step in Bhutan’s political modernisation." },
      { slug: "first-five-year-plan-1961", text: "In 1961 came the first Five-Year Plan, marking the start of organised road-building, schools and health services. Its scope still needs checking against official planning records." },
      { slug: "un-membership-1971", text: "On 21 September 1971 Bhutan was admitted to the United Nations, a significant step in its international engagement." },
      { slug: "fourth-king-accession-1972", text: "In 1972 Jigme Singye Wangchuck became the Fourth King. His reign is closely linked with the idea of Gross National Happiness and with the later move to constitutional monarchy." },
      { slug: "tourism-opens-1974", text: "In 1974 Bhutan began admitting foreign tourists, a sector the state has since regulated with an emphasis on limiting numbers and impact." },
      { slug: "television-internet-1999", text: "In 1999, commonly dated to the Silver Jubilee of the Fourth King’s reign, television and public internet access arrived." },
    ],
    unknown: "Contested and sensitive episodes of the late twentieth century are not yet covered. They need careful, balanced sourcing before they are written.",
  },
  VII: {
    lede: "The newest chapter is a change of government that came from the throne itself.",
    beats: [
      { slug: "fourth-king-abdication-2006", text: "On 14 December 2006 the Fourth King abdicated, a step that came before the Constitution and the first national elections." },
      { slug: "india-treaty-revised-2007", text: "In 2007 the 1949 Treaty of Friendship with India was revised; it is widely described as strengthening Bhutan’s role in conducting its own foreign relations. The treaty text itself should be read for the exact terms." },
      { slug: "first-national-elections-2008", text: "In March 2008 Bhutan held its first elections to a new National Assembly, beginning parliamentary democracy." },
      { slug: "constitution-2008", text: "On 18 July 2008 the Constitution formalised parliamentary democracy with the Druk Gyalpo as head of state, following a drafting process led by the Fourth King and the Royal Government." },
      { slug: "fifth-king-coronation-2008", text: "On 6 November 2008, after the constitutional transition, the Fifth King was crowned in Thimphu." },
      { slug: "royal-wedding-2011", text: "In October 2011 the Fifth King’s wedding took place at Punakha Dzong; the exact date should be confirmed against official sources." },
    ],
    unknown: "How the new institutions have worked in practice, and the debates around them, are not yet researched.",
  },
  VIII: {
    lede: "Beyond the record of kings and treaties lies a living culture: festivals, craft, language and daily life.",
    beats: [],
    unknown: "This chapter has no records yet. Living culture is best described with the people who practise it; we will not write it from a distance.",
  },
  IX: {
    lede: "The story is not finished. What comes next will be written by Bhutanese people.",
    beats: [],
    unknown: "This chapter has no records yet. We will add only verified contemporary developments.",
  },
};

// Display labels only. Story and discovery stores retain their original names.
const springLabels:Readonly<Record<string,string>>={
  '가을 호수':'거울 호수',
  '가을 카페':'봄 정원 카페',
  '언덕 전망대':'하늘 전망대',
  '프로젝트 전시 구역':'BLOOM 전시관',
  '유리 온실':'유리 연구관',
  '야외 무대':'게임 스튜디오',
}

export const springPlace=(name:string)=>springLabels[name]??name

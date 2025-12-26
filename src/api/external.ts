import axios from 'axios';

const robotApiToken = 'b1812cb7-2513-408b-bb22-d9f91b099fbd'

const getServos = async () => {
  return await axios.get(`https://robot-api.hacknao.edu.vn/robot/api/v1/llm/servo?token=${robotApiToken}`);
}
const getMoods = async () => {
  return await axios.get(`https://robot-api.hacknao.edu.vn/robot/api/v1/llm/moods?token=${robotApiToken}`);
}

export { getServos, getMoods };


// proposeBall.ts
import axios from "axios";
import { Match } from "../../../data/dto/Match";
import { http } from "../../../shared/lib/http";

export async function proposeBall(matchId: number, userId: number): Promise<Match> {
    const res = await http.post<Match>(
      `/api/matches/${matchId}/proposer-ballon`, // 👈 retiré le slash final
      null,
      { params: { userId } }
    );
  
    return res.data;
  }
  
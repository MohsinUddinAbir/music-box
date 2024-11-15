import { getAuthUser } from "@/app/libs/authVerify";
import prisma from "@/app/libs/prisma";
import axios from "axios";
import { NEXT_BASE_URL, TWITTER_CLIENT_ID, TWITTER_CLIENT_SECRET } from "@/app/libs/config";

import { NextRequest, NextResponse } from "next/server";
const CLIENT_URL = NEXT_BASE_URL + "/profile";
const TWITTER_API_ENDPOINT = "https://api.twitter.com/2";

type TwitterTokenResponse = {
  token_type: string;
  expires_in: number;
  access_token: string;
  scope: string;
};

const twitterOauthTokenParams = {
  client_id: TWITTER_CLIENT_ID,
  code_verifier: "8KxxO-RPl0bLSxX5AWwgdiFbMnry_VOKzFeIlVA7NoA",
  redirect_uri: NEXT_BASE_URL + `/api/user/xauth`,
  grant_type: "authorization_code",
};

const BasicAuthToken = Buffer.from(`${TWITTER_CLIENT_ID}:${TWITTER_CLIENT_SECRET}`, "utf8").toString("base64");

async function getTwitterOAuthToken(code: string) {
  try {
    const res = await axios.post<TwitterTokenResponse>(TWITTER_API_ENDPOINT + "/oauth2/token", new URLSearchParams({ ...twitterOauthTokenParams, code }).toString(), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${BasicAuthToken}`,
      },
    });

    return res.data;
  } catch (err) {
    console.error(err);

    return null;
  }
}

interface TwitterUser {
  id: string;
  name: string;
  username: string;
}

async function getTwitterUser(accessToken: string): Promise<TwitterUser | null> {
  try {
    const res = await axios.get<{ data: TwitterUser }>(TWITTER_API_ENDPOINT + "/users/me", {
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return res.data.data ?? null;
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code");
    if (!code) {
      return NextResponse.redirect(CLIENT_URL);
    }

    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.redirect(CLIENT_URL);
    }

    const oAuthToken = await getTwitterOAuthToken(code);
    if (!oAuthToken) {
      return NextResponse.redirect(CLIENT_URL);
    }

    const twitterUser = await getTwitterUser(oAuthToken.access_token);
    if (!twitterUser) {
      return NextResponse.redirect(CLIENT_URL);
    }

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        twitter: {
          upsert: {
            create: {
              xid: twitterUser.id,
              name: twitterUser.name,
              username: twitterUser.username,
              tokenType: oAuthToken.token_type,
              expiresIn: oAuthToken.expires_in,
              accessToken: oAuthToken.access_token,
            },
            update: {
              xid: twitterUser.id,
              name: twitterUser.name,
              username: twitterUser.username,
              tokenType: oAuthToken.token_type,
              expiresIn: oAuthToken.expires_in,
              accessToken: oAuthToken.access_token,
            },
          },
        },
      },
    });

    return NextResponse.redirect(CLIENT_URL);
  } catch (err) {
    return NextResponse.redirect(CLIENT_URL);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const twitter = await prisma.twitter.findFirst({
      where: {
        userId: user.id,
      },
    });

    if (twitter) {
      const upUser = await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          twitter: {
            delete: {},
          },
        },
        include: {
          twitter: true,
          discord: true,
        },
      });

      return NextResponse.json({ user: upUser, message: "X disconnected!" });
    } else {
      const upUser = await prisma.user.findUnique({
        where: {
          id: user.id,
        },
        include: {
          twitter: true,
          discord: true,
        },
      });

      return NextResponse.json({ user: upUser, message: "X disconnected!" });
    }
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

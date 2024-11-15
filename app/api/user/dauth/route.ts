import axios from "axios";
import prisma from "@/app/libs/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/app/libs/authVerify";
import { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, NEXT_BASE_URL } from "@/app/libs/config";

const CLIENT_URL = NEXT_BASE_URL + "/profile";
const DISCORD_API_ENDPOINT = "https://discord.com/api/v10";

type DiscordTokenResponse = {
  token_type: string;
  expires_in: number;
  access_token: string;
  refresh_token: string;
  scope: string;
};

async function getDiscordOAuthToken(code: string) {
  try {
    const data = {
      grant_type: "authorization_code",
      code: code,
      redirect_uri: NEXT_BASE_URL + `/api/user/dauth`,
    };

    const res = await axios.post<DiscordTokenResponse>(DISCORD_API_ENDPOINT + "/oauth2/token", data, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      auth: {
        username: DISCORD_CLIENT_ID,
        password: DISCORD_CLIENT_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    console.error(err);
    return null;
  }
}

interface DiscordUser {
  id: string;
  username: string;
  email: string;
  verified: boolean;
  avatar: string | null;
  discriminator: string;
  public_flags: number;
  flags: number;
  banner: string | null;
  accent_color: string | null;
  global_name: string | null;
  avatar_decoration_data: string | null;
  banner_color: string | null;
  clan: string | null;
  mfa_enabled: boolean;
  locale: string;
  premium_type: number;
}

async function getDiscordUser(accessToken: string): Promise<DiscordUser | null> {
  try {
    const res = await axios.get<DiscordUser>(DISCORD_API_ENDPOINT + "/users/@me", {
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return res.data ?? null;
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

    const oAuthToken = await getDiscordOAuthToken(code);
    if (!oAuthToken) {
      return NextResponse.redirect(CLIENT_URL);
    }

    const discordUser = await getDiscordUser(oAuthToken.access_token);
    if (!discordUser) {
      return NextResponse.redirect(CLIENT_URL);
    }

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        discord: {
          upsert: {
            create: {
              did: discordUser.id,
              name: discordUser.global_name ?? "",
              username: discordUser.username,
              avatar: discordUser.avatar,
              banner: discordUser.banner,
              tokenType: oAuthToken.token_type,
              expiresIn: oAuthToken.expires_in,
              accessToken: oAuthToken.access_token,
              refreshToken: oAuthToken.refresh_token,
            },
            update: {
              did: discordUser.id,
              name: discordUser.global_name ?? "",
              username: discordUser.username,
              avatar: discordUser.avatar,
              banner: discordUser.banner,
              tokenType: oAuthToken.token_type,
              expiresIn: oAuthToken.expires_in,
              accessToken: oAuthToken.access_token,
              refreshToken: oAuthToken.refresh_token,
            },
          },
        },
      },
    });

    return NextResponse.redirect(CLIENT_URL);
  } catch (err) {
    console.log(err);
    return NextResponse.redirect(CLIENT_URL);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const discord = await prisma.discord.findFirst({
      where: {
        userId: user.id,
      },
    });

    if (discord) {
      const upUser = await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          discord: {
            delete: {},
          },
        },
        include: {
          twitter: true,
          discord: true,
        },
      });

      return NextResponse.json({ user: upUser, message: "Discord disconnected!" });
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

      return NextResponse.json({ user: upUser, message: "Discord disconnected!" });
    }
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

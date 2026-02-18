require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { createClient } = require('@supabase/supabase-js');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function updateAvatars() {
    const { data: managers } = await supabase.from('managers').select('id, discord_id');

    for (const manager of managers) {
        try {
            const user = await client.users.fetch(manager.discord_id);
            const avatarURL = user.displayAvatarURL({ dynamic: true, size: 1024 });

            await supabase
                .from('managers')
                .update({ discord_avatar_url: avatarURL })
                .eq('id', manager.id);

            console.log(`Updated avatar for ${user.username}`);
        } catch (err) {
            console.error(`Failed to fetch/update for ${manager.discord_id}:`, err.message);
        }
    }
}

client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}`);
    await updateAvatars();
    console.log('All avatars updated!');
    process.exit(0); // optional if you want it to run once and exit
});

client.login(process.env.DISCORD_TOKEN);

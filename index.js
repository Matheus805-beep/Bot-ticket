require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

/* ================= CONFIGURAÇÃO ================= */
const CONFIG = {
  nomeServidor: "ORG TK",
  categoriaNome: "🎫 TICKETS",
  cargoSuporte: null, // Coloque o ID do cargo de suporte, se quiser
  corEmbed: "#1E90FF", // Azul profissional
  thumbnail: "https://i.imgur.com/yourImage.png", // Logo da ORG TK
  banner: "https://i.imgur.com/yourBanner.png" // Banner opcional
};
/* ================================================= */

client.once("ready", () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
});

/* ================= COMANDOS E INTERAÇÕES ================= */
client.on("interactionCreate", async (interaction) => {

  /* ===== COMANDO /painel ===== */
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "painel") {

      const embedTicket = new EmbedBuilder()
        .setTitle("🎫 ORG TK TICKET")
        .setDescription("Olá! 👋\nEscolha uma opção abaixo para abrir seu ticket. Nossa equipe irá responder o mais rápido possível!")
        .setColor(CONFIG.corEmbed)
        .setThumbnail(CONFIG.thumbnail)
        .setImage(CONFIG.banner)
        .setFooter({ text: "Sistema profissional de tickets • ORG TK" })
        .setTimestamp();

      const menu = new StringSelectMenuBuilder()
        .setCustomId("selecionar_ticket")
        .setPlaceholder("Selecione uma opção...")
        .addOptions([
          {
            label: "Denúncias",
            description: "Abrir ticket para denunciar alguém",
            value: "denuncias",
            emoji: "⚠️"
          },
          {
            label: "Ajuda",
            description: "Abrir ticket para receber ajuda",
            value: "ajuda",
            emoji: "❓"
          },
          {
            label: "Falar com ADM",
            description: "Abrir ticket para falar diretamente com um administrador",
            value: "adm",
            emoji: "👑"
          }
        ]);

      const row = new ActionRowBuilder().addComponents(menu);

      await interaction.reply({ embeds: [embedTicket], components: [row] });
    }
  }

  /* ===== MENU DE SELEÇÃO ===== */
  if (interaction.isStringSelectMenu()) {
    if (interaction.customId === "selecionar_ticket") {

      const guild = interaction.guild;
      const escolha = interaction.values[0]; // denucias / ajuda / adm

      let categoria = guild.channels.cache.find(
        c => c.name === CONFIG.categoriaNome && c.type === ChannelType.GuildCategory
      );

      if (!categoria) {
        categoria = await guild.channels.create({
          name: CONFIG.categoriaNome,
          type: ChannelType.GuildCategory
        });
      }

      const canal = await guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: categoria.id,
        permissionOverwrites: [
          {
            id: guild.roles.everyone,
            deny: [PermissionsBitField.Flags.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages,
              PermissionsBitField.Flags.ReadMessageHistory
            ]
          },
          CONFIG.cargoSuporte
            ? {
                id: CONFIG.cargoSuporte,
                allow: [PermissionsBitField.Flags.ViewChannel]
              }
            : null
        ].filter(Boolean)
      });

      let tituloEmbed = "";
      let descricaoEmbed = "";
      let emojiEmbed = "";

      switch (escolha) {
        case "denuncias":
          tituloEmbed = "⚠️ Ticket de Denúncia";
          descricaoEmbed = `${interaction.user}, descreva sua denúncia aqui.`;
          emojiEmbed = "⚠️";
          break;
        case "ajuda":
          tituloEmbed = "❓ Ticket de Ajuda";
          descricaoEmbed = `${interaction.user}, descreva sua dúvida ou problema aqui.`;
          emojiEmbed = "❓";
          break;
        case "adm":
          tituloEmbed = "👑 Ticket para ADM";
          descricaoEmbed = `${interaction.user}, aguarde um administrador entrar em contato.`;
          emojiEmbed = "👑";
          break;
      }

      const embed = new EmbedBuilder()
        .setTitle(tituloEmbed)
        .setDescription(descricaoEmbed)
        .setColor(CONFIG.corEmbed);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("fechar_ticket")
          .setLabel("Fechar Ticket")
          .setStyle(ButtonStyle.Danger)
          .setEmoji("🔒")
      );

      await canal.send({ content: `<@${interaction.user.id}>`, embeds: [embed], components: [row] });
      await interaction.reply({ content: `✅ Ticket criado: ${canal}`, ephemeral: true });
    }
  }

  /* ===== BOTÕES ===== */
  if (interaction.isButton()) {

    if (interaction.customId === "fechar_ticket") {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("deletar_ticket")
          .setLabel("Deletar Ticket")
          .setStyle(ButtonStyle.Secondary)
          .setEmoji("🗑️")
      );

      const embed = new EmbedBuilder()
        .setTitle("🔒 Ticket Fechado")
        .setDescription("Este ticket foi fechado.\nClique abaixo para deletar.")
        .setColor("Red");

      await interaction.update({ embeds: [embed], components: [row] });
    }

    if (interaction.customId === "deletar_ticket") {
      await interaction.reply({ content: "🗑️ Deletando ticket em 5 segundos..." });
      setTimeout(() => {
        interaction.channel.delete();
      }, 5000);
    }
  }
});

/* ================= REGISTRO DE COMANDO SLASH ================= */
client.on("ready", async () => {
  const data = [{
    name: "painel",
    description: "Enviar painel de tickets"
  }];

  await client.application.commands.set(data);
});

client.login(process.env.TOKEN);

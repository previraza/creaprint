'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Bell, Mail, MessageSquare } from 'lucide-react'

export default function NotificationsPage() {
  const [settings, setSettings] = useState({
    emailOnNewProject: true,
    emailOnCommentMention: true,
    emailOnOrgInvitation: true,
    emailOnBillingAlert: true,
    pushNotifications: true,
    slackNotifications: false,
  })

  const handleToggle = (key: keyof typeof settings) => {
    setSettings({
      ...settings,
      [key]: !settings[key],
    })
  }

  const handleSave = async () => {
    // TODO: Save settings to API
    console.log('Saving notification settings:', settings)
  }

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Notifications par email
          </CardTitle>
          <CardDescription>
            Choisissez les emails que vous souhaitez recevoir
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition">
            <div>
              <p className="font-medium">Nouveaux projets</p>
              <p className="text-sm text-muted-foreground">Alertes sur vos nouveaux projets</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailOnNewProject}
              onChange={() => handleToggle('emailOnNewProject')}
              className="w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition">
            <div>
              <p className="font-medium">Mentions et commentaires</p>
              <p className="text-sm text-muted-foreground">Quand quelqu'un vous mention</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailOnCommentMention}
              onChange={() => handleToggle('emailOnCommentMention')}
              className="w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition">
            <div>
              <p className="font-medium">Invitations d'organisation</p>
              <p className="text-sm text-muted-foreground">Quand on vous invite dans une org</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailOnOrgInvitation}
              onChange={() => handleToggle('emailOnOrgInvitation')}
              className="w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition">
            <div>
              <p className="font-medium">Alertes de facturation</p>
              <p className="text-sm text-muted-foreground">Alertes liées à votre abonnement</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailOnBillingAlert}
              onChange={() => handleToggle('emailOnBillingAlert')}
              className="w-4 h-4"
            />
          </div>
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notifications push
          </CardTitle>
          <CardDescription>
            Notifications en temps réel sur votre navigateur
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="font-medium">Activer les notifications</p>
              <p className="text-sm text-muted-foreground">Recevoir les alertes en temps réel</p>
            </div>
            <input
              type="checkbox"
              checked={settings.pushNotifications}
              onChange={() => handleToggle('pushNotifications')}
              className="w-4 h-4"
            />
          </div>
        </CardContent>
      </Card>

      {/* Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Intégrations
          </CardTitle>
          <CardDescription>
            Connectez d'autres services pour recevoir les notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <span className="mr-2">⚡</span>
            Connecter Slack
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <span className="mr-2">🚀</span>
            Connecter Discord
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <span className="mr-2">💬</span>
            Connecter Telegram
          </Button>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave}>
          Sauvegarder les préférences
        </Button>
      </div>
    </div>
  )
}

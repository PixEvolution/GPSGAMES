# CARPG radio: every word that is said on the air. All people, businesses and stations here are made up.
# (voice, speed, text). A list of tuples is a conversation.
N='af_nova';R='am_onyx';D='am_fenrir';H='am_michael';M='af_bella'
DJ={
'nite':{'v':(N,1.12),'id':[
 "Nite Run ninety four one. Breakbeats, bass, and bad decisions.",
 "You're locked to Nite Run. If your mirrors are not shaking, turn it up.",
 "Ninety four one, Nite Run Radio. Lights on. Windows down."],
 'dj':[
 "This is Kaz on Nite Run. Shout out to Deuce, who swears his car is stock. Deuce. We can hear it from the studio.",
 "Kaz here. Somebody texted in, how do I go faster for free? Easy. Take the junk out of your trunk. Next record.",
 "Word is there's a meet tonight. I don't know where, I don't know when, and if the cops ask, I don't know you.",
 "You're riding with Kaz. Quick reminder. Cold tires do not grip. Warm them up, or meet a mailbox.",
 "Big Tone called the station. He says he won last night. Jax called too. He says Big Tone is a liar. We love it here."],
 'wx':{'clear':"Clear skies on Nite Run. No excuses. Go drive.",'rain':"It's wet out there tonight. Leave some room, take it easy on the gas, and mind the painted lines. They're ice when they're wet.",'snow':"Snow on the road. Slow hands, slow feet. And please, clean the whole windshield, not just a little hole.",'fog':"Fog out there. Low beams, not high beams. High beams just light up the wall in front of you."},
 'tm':{'morn':"Good morning. Or, if you haven't slept, good night. It's Kaz.",'day':"Daytime on Nite Run. We're only half awake, but the bass is not.",'eve':"Sun's going down. That's our time. This is Nite Run.",'night':"It's late. The road's empty. This one's for everybody still out there."}},
'low':{'v':(R,.98),'id':[
 "One oh one seven, The Lowdown. Slow and low.",
 "The Lowdown. Music for the long way home.",
 "You got The Lowdown, one oh one seven. Lean back."],
 'dj':[
 "It's your Uncle Rell on The Lowdown. I bought a car last week for eight hundred dollars. It has three owners. All of them were in it when I found it.",
 "Uncle Rell here. Let me tell you something about a clean car. Costs you a bucket, a sponge, and one hour. Looks like a thousand dollars. Go wash your car.",
 "This one goes out to everybody on the second shift. We see you. Traffic's light. Get home safe.",
 "Uncle Rell. My nephew asked me how to pick a good used car. I said, bring a flashlight, bring a friend, and leave your feelings at home.",
 "Y'all ever smell something sweet when the heater's on? That ain't candy. That's coolant. Go get that looked at. Then come back to The Lowdown."],
 'wx':{'clear':"Nothing but clear sky over The Lowdown. Drop that window. Let the elbow breathe.",'rain':"Rain's coming down, family. Lights on, wipers on, and slow that thing down.",'snow':"It's snowing. Uncle Rell is inside. You be careful. Everything takes longer when it's white out there. Especially stopping.",'fog':"Can't see past the hood out there. Take your time. Nobody ever got famous for being early."},
 'tm':{'morn':"Good morning, good morning. Coffee's hot, engine's cold. Give both of them a minute.",'day':"Middle of the day on The Lowdown. Lunch break music. Take the full hour.",'eve':"Evening, family. Work's done. Take the long way.",'night':"After hours on The Lowdown. Keep it down in the parking lot. Folks are sleeping."}},
'torq':{'v':(D,1.06),'id':[
 "Ninety seven nine, The Torque! Rock you can feel in the pedals.",
 "The Torque. No keyboards were harmed. We never owned any.",
 "This is The Torque, ninety seven nine. Righty tighty. Lefty loud."],
 'dj':[
 "Wrench here, on The Torque. I spent all Saturday looking for a ten millimeter socket. I own eleven of them. I found none.",
 "It's Wrench. Pro tip. If the bolt won't move, stop. Spray it, walk away, eat a sandwich. The bolt gets lonely and gives up.",
 "You know what this truck needs? Nothing. You know what I'm gonna do? Buy parts for it.",
 "This is Wrench. Never, ever, get under a car that's only on a jack. Jack stands. Every time. I need you alive. You're our whole audience.",
 "Somebody asked if I can fix a transmission. Buddy, I can take one apart. Putting it back is a different question."],
 'wx':{'clear':"It's clear out! That means your car is dirty and everybody can see it.",'rain':"Raining! Brakes work great in the rain, right up until they don't. Leave some space.",'snow':"Snow day! Rear wheel drive people, we love you, and we'll wave when we go around you.",'fog':"Fog! If you can't see it, don't race it."},
 'tm':{'morn':"Get up! It's morning, it's The Torque, and the neighbors already hate you.",'day':"Middle of the day. Wrenches down, volume up.",'eve':"It's quitting time! Clock out, crank it up.",'night':"It's late, it's loud, it's The Torque."}},
}
A='am_puck';B='af_sarah';C='am_eric';E_='bm_george';F='af_jessica';G='am_liam';S='af_heart'
ADS={
'ron':[(A,1.12,"Bad credit? No credit? Never heard of credit? Come on down to Big Ron's Pretty Good Cars! We got cars with doors! We got cars with most of the doors!"),(B,1.25,"Every sale is as is. Bring a flashlight. Big Ron is not a real name.")],
'lube':[(F,1.05,"When did you last change your oil? If you had to think about it, that's your answer. Quick Dip Oil. In, out, and twenty minutes. No, you do not need the forty dollar air filter. We'll ask anyway.")],
'tow':[(C,1.0,"You're on the side of the road. It's dark. It's raining. Your friend with the truck isn't answering. Hookline Towing is answering. Hookline. We've seen worse.")],
'dash':[(G,1.08,"New from Glovebox Snacks! Beef sticks you forgot about! Aged in your car since last summer. Glovebox Snacks. If you can find it, you can eat it."),(B,1.3,"Do not eat it.")],
'law':[(E_,1.0,"Hello. I am a lawyer. If you have been in an accident, do three things. Make sure everybody is okay. Take pictures. And do not say, my bad. Pemberton and Pemberton. We're sorry. Legally, we are not sorry.")],
'tint':[(G,1.1,"Shady Dave's Window Tint! How dark can I go? Depends on your state. How dark will Dave go? Dave has no idea what state he's in!"),(B,1.25,"Check your local tint law before you buy.")],
'ins':[(S,1.02,"Life happens. Deer happen. Shopping carts really happen. Ditchwater Insurance covers you when it does. Liability only pays for the other car. Ask us what pays for yours. Ditchwater. Stay out of one.")],
'wash':[(F,1.12,"Road salt eats cars. It starts underneath, where you never look. Suds Bucket Car Wash rinses the bottom, too. Eight dollars today, or a new floor next year. Suds Bucket. Get under it.")],
'gym':[(A,1.1,"Can't get that wheel nut loose? Maybe it's not the nut. Maybe it's you! Iron Lug Gym! First week free! We lift things, and we put them back where we found them!")],
'dine':[(S,.98,"It's two in the morning, and you're hungry. Turn left at the only light. Dottie's All Night Diner. The coffee is hot, the pie is honest, and the parking lot is full of very nice cars. Nobody's racing. That's what we told the police.")],
'part':[(H,1.05,"You need the part. We've got the part. It's the wrong part. Come back. We've got the right part. Bolt Barn. Bring the old one with you. Please.")],
'psa':[(B,1.0,"This message is for everybody holding a phone right now. At fifty five miles an hour, five seconds of looking down is a whole football field. With your eyes shut. Put it down. The text can wait.")],
}
TALK=[ # Under the Hood, with Hank and Marge. True advice, silly people.
[(H,1.04,"You're under the hood, with Hank and Marge. Caller, what's it doing?"),('am_echo',1.0,"It squeals when I brake. Been doing it a month. Last week it stopped squealing!"),(M,1.05,"Oh, that's great. Hank, tell him why that's not great."),(H,1.04,"The squeal is a little metal tab. It's telling you the pads are thin. If it went from a squeal to a grind, the pads are gone. Now it's metal on metal, and it's eating the rotors."),(M,1.05,"So a small job became a bigger job. Stop driving it, and get pads and rotors.")],
[(M,1.05,"Next caller, you're on Under the Hood."),('af_kore',1.0,"Hi. I turn the key, and it just goes click click click click."),(H,1.02,"Lots of fast clicks? That's a weak battery, nine times out of ten. Look at the clamps first. If they're green and crusty, clean them and try again."),(M,1.05,"And if you need a jump. Red on the dead battery. Red on the good one. Black on the good one. And the last black clamp goes on bare metal, away from the dead battery."),(H,1.02,"Because batteries can make gas, and gas likes sparks. Metal. Away from the battery. Say it with me.")],
[(H,1.04,"Under the Hood. Who's this?"),('am_liam',1.05,"My temperature gauge is all the way up, and there's steam. I'm on the highway. Right now."),(M,1.08,"Okay. Turn off the air conditioning, turn the heater on full blast, and pull over as soon as it's safe. Then shut it off."),('am_liam',1.05,"Should I open the radiator cap?"),(H,1.1,"No! No. It's boiling, and it's under pressure. Wait until it's cold. Then check the coolant, and look for the leak."),(M,1.05,"A tow is cheaper than an engine. Good luck, honey.")],
[(M,1.05,"We get this one every week. How much air goes in my tires?"),(H,1.02,"And everybody reads the number on the tire. That's not it! That's the most the tire can take. The right number is on a sticker, inside the driver's door."),(M,1.05,"Check it cold, before you drive. And while you're down there, stick a quarter in the tread. If you can see the top of George's head, start shopping for tires.")],
[(H,1.04,"Caller, go ahead."),('af_sky',1.0,"I found a car for two thousand dollars. The guy says it ran when he parked it."),(M,1.05,"Hank is laughing, so I'll answer. They all ran when they parked it, sweetie."),(H,1.02,"Ask him not to warm it up before you get there. A cold start tells you the truth. Look at the smoke. White that stays is coolant. Blue is oil. Black is too much gas."),(M,1.05,"And the name on the title has to match the person selling it. If it doesn't, you walk away. Even if it's pretty.")],
[(M,1.05,"You're on Under the Hood. What have you got?"),('am_adam',1.0,"My check engine light is flashing. I put tape over it."),(H,1.02,"Take the tape off, my friend. If it's on steady, get it checked soon. If it's flashing, the engine is misfiring right now. Raw fuel is going into the catalytic converter, and cooking it."),(M,1.05,"Back off the gas, and don't drive it far. It might be a forty dollar coil today. That converter can be over a thousand.")],
[(H,1.04,"Letter from a listener. My car pulls to the right. Is it haunted?"),(M,1.05,"When does it pull? If it's all the time, check the tire pressure, then get an alignment."),(H,1.02,"If it only pulls when you brake, that's different. That can be a sticky caliper on one side. After a drive, one wheel will be a lot hotter than the other."),(M,1.05,"Don't touch it to find out. Just hold your hand near it. And no. It's not haunted. Probably.")],
[(M,1.05,"Last call of the hour."),('af_alloy',1.0,"I checked my oil, and it looks like a chocolate milkshake."),(H,1.0,"Oh boy. Is it only under the cap, or on the dipstick too?"),('af_alloy',1.0,"On the dipstick."),(M,1.05,"Then don't start it again. Milky oil means coolant is getting in. Very often that's a head gasket."),(H,1.02,"A little foam only under the cap can just be short trips in the cold. But on the stick? Tow it. Don't drive it."),(M,1.05,"And don't drink it, Hank.")],
]
TALKID=["Sixteen ten A M. Under the Hood. Real answers, bad jokes.","Under the Hood with Hank and Marge. If it leaks, call us. If it doesn't leak, check that there's oil in it."]
